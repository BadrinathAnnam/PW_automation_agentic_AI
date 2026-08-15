import { type Page, type Browser, type BrowserContext, chromium } from 'playwright';
import { GoogleGenAI, Type, type Schema } from '@google/genai';
import { LoginPage } from '@pages/login.page.js';
import * as dotenv from 'dotenv';

dotenv.config();

// Initialize the Gemini client safely
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in the environment variables.");
}
const ai = new GoogleGenAI({ apiKey });
// Define interfaces for Type Safety
interface ExtractedElement {
    id: number;
    tagName: string;
    type: string | null;
    role: string | null;
    text: string | null;
    placeholder: string | null;
    alt: string | null;
    title: string | null;
    testId: string | null;
    idAttribute: string | null;
    classes: string | null;
}

interface PlaywrightLocatorResult {
    elementDescription: string;
    tagName: string;
    playwrightCode: string;
    locatorStrategy: string;
}

interface GeminiResponse {
    locators: PlaywrightLocatorResult[];
}

/**
 * Injectable browser script to extract only interactive elements.
 */
function extractInteractiveElements(): ExtractedElement[] {
    // Cast to any to bypass strict DOM type checking during evaluation context
    const elements = document.querySelectorAll('button, input, select, textarea, a, [role], [data-testid]');
    
    return Array.from(elements).map((el: any, index: number): ExtractedElement => {
        return {
            id: index,
            tagName: el.tagName.toLowerCase(),
            type: el.getAttribute('type'),
            role: el.getAttribute('role'),
            text: el.innerText?.trim().substring(0, 50) || null,
            placeholder: el.getAttribute('placeholder'),
            alt: el.getAttribute('alt'),
            title: el.getAttribute('title'),
            testId: el.getAttribute('data-testid'),
            idAttribute: el.id || null,
            classes: el.className || null
        };
    }).filter((item: ExtractedElement) => 
        item.text || item.placeholder || item.testId || item.idAttribute || item.role
    );
}

/**
 * Utility to analyze interactive elements on a page and generate locators using Gemini.
 */
export async function analyzePageLocators(url: string, isAuthenticated: boolean = false): Promise<void> {
    console.log(`🚀 Launching browser for: ${url} (Authenticated: ${isAuthenticated})`);
    const browser: Browser = await chromium.launch({ headless: true });
    const context: BrowserContext = await browser.newContext();
    const page: Page = await context.newPage();

    if (isAuthenticated) {
        console.log("🔐 Performing authenticated login...");
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
        // Assuming credentials exist in environment variables
        await loginPage.login(process.env.QA_USER_EMAIL!, process.env.QA_USER_PASSWORD!);
        await page.waitForLoadState('networkidle');
        console.log("✅ Login successful.");
    }

    await page.goto(url, { waitUntil: 'networkidle' });

    const cleanedDOMData: ExtractedElement[] = await page.evaluate(extractInteractiveElements);

    await browser.close();
    console.log(`📦 Extracted ${cleanedDOMData.length} interactive elements. Invoking Gemini...`);

    const locatorSchema: Schema = {
        type: Type.OBJECT,
        properties: {
            locators: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        elementDescription: { type: Type.STRING },
                        tagName: { type: Type.STRING },
                        playwrightCode: { type: Type.STRING },
                        locatorStrategy: { type: Type.STRING }
                    },
                    required: ["elementDescription", "tagName", "playwrightCode", "locatorStrategy"]
                }
            }
        },
        required: ["locators"]
    };

    const prompt = `
    You are an expert SDET. Analyze these interactive elements and generate semantic Playwright locators.
    Prioritize: getByTestId > getByRole > getByLabel > getByPlaceholder/Text.
    Elements Data: ${JSON.stringify(cleanedDOMData, null, 2)}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: locatorSchema
            }
        });

        if (response.text) {
            const result: GeminiResponse = JSON.parse(response.text);
            console.log("\n🎯 Generated Playwright Locators Matrix:\n");
            console.table(result.locators);
        }
    } catch (error) {
        console.error("❌ Locator analysis failure:", error);
    }
}

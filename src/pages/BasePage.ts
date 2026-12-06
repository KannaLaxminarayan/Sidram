import {Page} from "playwright/test";
import { expect } from '@playwright/test';

export class BasePage
{
    page:Page;
    constructor(page:Page)
    {
        this.page=page;
    }

    async navigateTo(url: string)
    {
        await this.page.goto(url);
    }
  async enterText(locator: string, value: string)
    {
        await this.page.locator(locator).fill(value);
    }
    async click (locator: string)
    {
        await this.page.locator(locator).click();
    }
    async verifyElementVisible(locator: string)
    {
        await expect(this.page.locator(locator)).toBeVisible();
    }
}
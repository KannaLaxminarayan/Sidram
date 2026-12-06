import { Page } from '@playwright/test';
import {BasePage} from './BasePage';
import locators from '../locators/locators.json';
//locators is json file so no need to use {} while importing it. we can directly import it as a variable and use it in the code.

export class LoginPage extends BasePage
{
    constructor(page: Page)
    {
        super(page);
    }

    async enterUsername(username: string)
    {
        await this.enterText(locators.login.username, username);
    }
     async enterPassword(password: string)
    {
         await this.enterText(locators.login.password, password);
    }
    async clickLogin()
    {
        await this.click(locators.login.loginButton);
    }
    async verifyDashboardVisible()
    {
        await this.verifyElementVisible(locators.login.dashboard);
    }
    async verifyInvalidCredentials()
    {
        await this.verifyElementVisible(locators.login.InvalidCrdentials);
    }
}
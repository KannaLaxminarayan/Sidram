import { Given, When, Then } from '@cucumber/cucumber';
import { page } from '../hooks/hooks';
import { LoginPage } from '../pages/LoginPage';

let login:LoginPage;

Given('user need to navigate on {string}', async function (url:string) 
{
  login=new LoginPage(page);
  await login.navigateTo(url);
});

When('user enters  username as {string}', async function (username:string)
{
    await login.enterUsername(username);
});

When('user password as {string}', async function (password:string) 
{
  await login.enterPassword(password);
});

When('user click on login button', async function ()
{
  await login.clickLogin();
});

Then('user should navigate to next page', async function ()
{
    await login.verifyDashboardVisible();
});

Then ('user should not navigate to next page', async function ()
{
   await login.verifyInvalidCredentials();
});

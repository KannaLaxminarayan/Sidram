Feature: Login functionality

Background:
Given user need to navigate on "https://www.saucedemo.com/"

Scenario: Successful login with valid credentials
When user enters  username as "standard_user" 
When user password as "secret_sauce"
When user click on login button
Then user should navigate to next page

@Smoke
Scenario: Successful login with Invalid credentials
When user enters  username as "<username>" 
When user password as "<password>"
When user click on login button
Then user should not navigate to next page

Examples:
|username|password|
|standard_user1|secret_sauce1|
|standard_user|secret_sauce1|
|standard_user1|secret_sauce|


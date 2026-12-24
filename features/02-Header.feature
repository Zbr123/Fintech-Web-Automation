Feature: Site header

  Scenario: Header controls theme, language, primary navigation and mobile drawer
    Given I open the Bluecoins home page header
    Then the header should start in light mode
    When I switch the theme to dark
    Then the dark theme should be applied and persisted
    And the dark theme should still be active after reloading the page
    When I switch the theme back to light
    Then the light theme should be applied and persisted
    And the language menu should advertise every translation including German and Japanese
    When I switch the language to "de"
    Then the German home page should be translated with consistent alternates
    When I switch the language back to English
    Then the English home page should be restored
    When I follow the primary navigation to "Getting started"
    Then the "Getting started" section should be displayed
    When I follow the primary navigation to "Guide"
    Then the "Guide" section should be displayed
    When I follow the primary navigation to "Settings"
    Then the "Settings" section should be displayed
    When I follow the primary navigation to "FAQ"
    Then the "FAQ" section should be displayed
    When I follow the primary navigation to "Changelog"
    Then the "Changelog" section should be displayed
    When I follow the primary navigation to "News"
    Then the "News" section should be displayed
    And the desktop navigation should be visible instead of the burger
    When I use a phone viewport
    Then the burger should be visible with the drawer closed
    When I open the mobile drawer
    Then the drawer should be expanded with a close label
    When I close the mobile drawer
    Then the burger should show the drawer closed
    When I open the mobile drawer and choose "FAQ"
    Then the "FAQ" section should be displayed

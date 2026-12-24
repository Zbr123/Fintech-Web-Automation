Feature: Content and companion calculators

  Scenario: Companion calculators, hubs, editorial pages and support links present their content
    Given I open the tip calculator landing page
    Then the tip calculator landing should link to its store, guide and privacy policy
    And the tip calculator guide and privacy pages should show their published titles
    When I open the BC Mortgage Calculator app landing page
    Then the app landing should link to its store listing, guide, privacy policy and web calculator
    And the app guide and privacy pages should show their published titles
    When I open the guide hub
    Then the guide hub should list the documentation tree
    And I open the debts and loans guide
    Then the debts and loans guide should be displayed
    When I open the settings hub
    Then the settings hub should list every settings section
    And I open the premium settings page
    Then the premium settings page heading should be "Premium"
    And I open the dashboard settings page
    Then the dashboard settings page heading should be "Dashboard"
    When the getting started, changelog, news, support and privacy pages render content
    Then the privacy page should state that no bank credentials are collected
    When I open the support page
    Then the support page should expose the general and iOS mailboxes

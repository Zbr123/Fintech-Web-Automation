Feature: Site search

  Scenario: Site search finds guides, supports deep links and handles unknown queries
    Given I search the website for "budget" from the header
    Then the search status should report results for "budget"
    And the search results should be highlighted and include the Budgets guide
    When I open the Budgets guide from the results
    Then the Budgets guide page should be displayed
    When I open the search results page for "budget"
    And I submit a new search for "mortgage" from the search page
    Then the search should report results for "mortgage" with mortgage links
    And reloading the search url for "mortgage" should reproduce the same search
    When I open the search results page for "zzzxqyqnotfound"
    Then the search page should show no results for "zzzxqyqnotfound"

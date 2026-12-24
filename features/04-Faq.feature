Feature: FAQ

  Scenario: Accordion keeps one answer open at a time and FAQPage structured data mirrors the questions
    Given I open the FAQ page
    Then the FAQ should list seven questions in order with the first answer expanded
    And the first answer should explain that Bluecoins never connects to bank accounts
    When I expand the second FAQ question
    Then the second answer should be expanded and the first collapsed
    And the second answer should explain that there is no web app
    When I collapse the second FAQ question
    Then the second answer should be collapsed
    And the structured FAQ data should list the same seven questions as the page

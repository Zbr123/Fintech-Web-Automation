Feature: Home page

  Scenario: Landing page presents the hero, store badges, footer destinations and accessibility baseline
    Given I open the Bluecoins home page
    Then the browser title should be the Bluecoins headline
    And the hero headline should mention tracking every currency
    And the main call to actions should link to both app stores
    And the footer should contain every required destination
    And every footer link opening a new tab should be hardened
    And the document should declare English and a main landmark with a single heading
    And every image should provide alternative text
    And every interactive control should expose an accessible name
    And the skip link should target the main landmark

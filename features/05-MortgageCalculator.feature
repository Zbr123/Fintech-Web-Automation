Feature: BC Mortgage Calculator

  Scenario: Mortgage loan calculations, validation, share links and schedule work end to end
    Given I open the BC Mortgage Calculator
    Then the calculator should show the default sample loan inputs
    And the sample loan summary should match the amortization oracle
    And the first and last amortization rows should match the oracle with 31 year groups
    When I enter the property value "500000"
    Then the payment summary should match the amortization oracle
    And the aria live announcer should read out the recalculated payment
    When I set the interest rate to "7.25" and the term to "15" years
    Then the payment summary should match the amortization oracle
    And the payoff month should be 180 months after the first payment
    And the schedule should contain 180 monthly rows
    When I customise the loan with a new property value, rate, escrow, extra payment and currency
    Then resetting the calculator should restore the sample loan
    When I clear the property value
    Then the calculator should show the property error "Enter a property value."
    And the calculator should show the incomplete loan state
    When I enter the property value "abc"
    Then the calculator should show the property error "Enter a property value."
    When I enter the property value "400000"
    Then the validation should clear and the summary should match the oracle
    And the aria live announcer should read out the recalculated payment
    When I set the loan term to "0" years
    Then the calculator should show the term error "Enter a term of at least one month."
    When I set the loan term to "30" years and the down payment to "150" percent
    Then the calculator should show the down payment errors
    When I set the down payment to "20" percent
    Then the validation should clear and the summary should match the oracle
    When I set an extra monthly payment of "200"
    Then the extra monthly payment should shorten the payoff by "6 yr 7 mo" and save interest
    When I set an extra yearly payment of "1200"
    Then the yearly extra should lower interest without changing the scheduled payment
    When I switch the currency to "EUR"
    Then every figure should use the euro symbol with unchanged numbers
    When I switch the currency back to "USD"
    Then the original dollar formatting should be restored
    Then resetting the calculator should restore the sample loan
    And clipboard access is granted for the share link
    When I configure a shared loan with property "525000", rate "5.75" and term "20" years
    And I copy the share link
    Then the shared link should point at the calculator with the configured values
    When I open the shared link in a fresh visit
    Then the shared loan inputs and summary should match the oracle
    Then resetting the calculator should restore the sample loan
    When I convert the down payment to an amount
    And I convert the down payment back to a percentage
    When I override the principal to "300000"
    Then I relink the principal to the property value
    When I set a down payment amount of "120000"
    Then converting back to a percentage should show "30" percent
    When I add HOA dues of "150", property tax of "3600" and home insurance of "1200"
    Then the escrow breakdown should add "$550.00" per month to the payment
    Then toggling the starting year should collapse and reopen it
    And a neighbouring year should open alongside the first year
    When I collapse all schedule years
    Then no year groups or monthly rows should be visible
    When I expand all schedule years
    Then every year group and all 360 monthly rows should be visible

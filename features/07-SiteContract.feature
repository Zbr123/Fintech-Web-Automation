Feature: Site contract

  Scenario: Public site contract covers robots, pages, metadata, structured data and locales
    Then the robots file should advertise a sitemap covering every key page
    And every key public page should answer HTTP 200 with its published title and heading
    And unknown routes should answer HTTP 404 with a link back home
    And the homepage should be served over HTTPS with HSTS and support HEAD
    And the homepage should expose canonical, OpenGraph, Twitter and hreflang metadata
    And the homepage JSON-LD graph should describe WebSite, Organization and SoftwareApplication
    And the mortgage calculator page should publish WebApplication, FAQ and breadcrumb structured data
    And the FAQ and guide pages should publish matching FAQPage and BreadcrumbList graphs
    And all advertised locales should serve translated homepages with a consistent hreflang graph
    And German localized pages should exist and unknown localized paths should return 404

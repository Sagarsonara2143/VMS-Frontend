# Platform plan catalog

The staff catalog returns ordered pages with `results` and `has_next`. It has no cycle parameter.
The admin page reads all pages before filtering, paginating six cards at a time and enabling CSV export.
The CSV covers the selected cycle across all pages, including private and unavailable terms.
The checkout picker retains server pagination. A revision creates a new plan with a unique code.
Existing subscriber prices remain on the old terms.

## Data needed from billing

The overview shows unavailable values until the backend provides an authorized aggregate query.
It needs a defined active plan count, distinct subscribed companies, active subscriptions grouped by
stable product family (including Basic and Professional), and monthly recurring revenue by currency.
Define how annual payments, cancellations and grace periods affect revenue and subscription status.
Provide an as-of timestamp and state whether totals apply to the whole catalog or a specified cycle.
For per-card counts, return active company counts keyed by plan ID. Names and codes alone cannot
identify product families across revisions. Company application totals cannot establish subscription status.

For larger catalogs, support cycle filtering before pagination and a matching export endpoint with
stable snapshot ordering. The current client must retrieve every page and concurrent catalog edits
can change the order between requests.

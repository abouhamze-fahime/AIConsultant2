# [MOCK] Invoice automation pilot

Cedar Lane Workflow Studio · Fictional training example only.

For a team receiving PDF invoices by email, start with ten synthetic invoices. Include a duplicate, a credit note and one invoice without a purchase order.

Extract the supplier, invoice number, currency and total into a draft register. Match on supplier and invoice number. Route duplicates and missing references to a reviewer. Keep payment approval with finance.

A useful acceptance test is whether all three exceptions reach the review queue without creating a payable.

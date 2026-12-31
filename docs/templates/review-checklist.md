# Review checklist

**Session and access**
- Can a token, code or link reach storage, a URL, a log or an error message?
- Can a late response restore a signed-out session or another company's data?
- Is every permission denied by default, and does the backend also enforce it?
- Are redirects and external links checked before use?

**Requests**
- Does the request match the backend contract?
- Is the payload validated, including its company ID?
- Can a write be sent twice by a retry, a double click or React Strict Mode?
- Is each request cancelled when it is no longer needed?

**Payments**
- Is payment ever shown as complete without the server saying so?
- Do plan, cycle and price come from the server?

**UI**
- Is a shared component duplicated or bypassed?
- Are loading, empty, error and success states clear and different?
- Does it work by keyboard, with labels and visible focus?
- Does it hold at 375 px?

**Structure**
- Do imports follow `app → layouts → features → shared`?
- Is each responsibility in the right place?
- Would the change break a feature that reuses this code?

**Evidence**
- Do tests cover denial, bad payloads and company switching, not only success?
- Does the log state what was actually run?

# Changelog

## 1.1.0

- Open Google Deep Review (`https://research.google/deepreview`) in a new tab when clicking the extension action on non-review tabs, while keeping one-click offline HTML export on supported review pages and adding no permissions.
- Update the toolbar tooltip (`actionTitle`) and the English/Korean README usage notes for the new behavior.
- Harden the public source allowlist `.gitignore` and `scripts/audit_public_source.py`: nested private AI instruction checks, forbidden-path checks before reading content, and case-insensitive path checks.
- Align the deferred Chrome Web Store reference docs and the Korean privacy policy draft with GitHub Releases distribution.

## 1.0.2 — local release candidate

- Replace HTML attribute blacklisting with rich-text/formula tag, attribute and CSS allowlists. Remove reference URL credentials, queries and fragments; document that this is not content anonymization.
- Make capture-port cleanup idempotent and remember cancellation while Chrome creates a download. Cancel late IDs and remove only the job's completed file if completion wins the cancellation race. Report cleanup failures.
- Add English fallback and Korean extension messages, plus an offline viewer language selector. Review content stays in its original language.
- Add English/Korean READMEs, fictional-document screenshots and a local GitHub-only release preparation/checksum workflow. Chrome Web Store submission is on hold.

This version has not been published by the preparation scripts. Verification results and remaining limits are recorded in `docs/release-verification.md`.

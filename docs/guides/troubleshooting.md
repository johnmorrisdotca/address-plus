---
title: Troubleshooting and FAQ
section: troubleshooting
order: 11
description: Interpret missing results, country selection and form validity.
---

## Understand missing values

A parser can return null. Postal and municipality lookups may return null, undefined or an empty collection according to their reference; these mean no matching known result, not permission to guess a region. A batch keeps null at the failed index. A field’s `address` is null for empty/unparseable input; `validation` is null when empty or disabled. Optional parsed fields are absent until found. Narrow results before passing them to a formatter or country validator.

## Resolve country and type choices

Pass the [optional country module](country-modules.md) in `countries` before using `country` to select it. Read the fields returned by that module. `useSnakeCase` changes runtime keys while the static interface describes camel-case keys. The [parsing guide](parsing.md) shows how to read the dynamic keys explicitly. Keep postal codes as strings to preserve leading zeros.

## Diagnose a form

Required empty fields are invalid; optional empty fields can be valid. Disabling checks still permits local parsing. A disabled field does not submit; an iframe cannot submit a field into its parent form. Use the native element in the form and read `checkValidity`/`reportValidity`. If text is not included in an event or setup URL, that is the documented private-value boundary; use trusted local getters/callbacks to access it. See [field details](form-field-and-embeds.md).

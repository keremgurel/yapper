# What support has taught us

[Support guide](README.md) · [Product operations](../operations/README.md)

Use this page for recurring patterns and checks. Keep case history private. The examples below are practice scenarios based on product behavior, not individual case records or claims of live resolution.

## An export failed or a scheduled post looks stuck

An imported overlay should remain an imported asset. The [editor reliability guide](../docs/native-editor-reliability.md) describes an unintended generation path. Test with synthetic footage and confirm that reopening the edit does not start a new generation.

## A second check worth making

A delayed status and a failed publication require different responses. Reconcile the destination before retrying. Verify a single post on the intended account and a matching final status.

## Adding a lesson

When a pattern repeats or one failure causes significant harm, add a dated note with the symptom, verified cause or open question, what helped, what failed and the next test. Link only a safe product record. State who owns the next check and when. Update the relevant scenario once the lesson changes the response. Revisit after release and record whether the problem recurred.

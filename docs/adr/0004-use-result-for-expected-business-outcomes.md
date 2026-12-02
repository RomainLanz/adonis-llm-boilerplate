# Use Result for expected business outcomes

Expected business outcomes use the small local `Result` type in `apps/web/src/core/result.ts`.

Actions and domain services return `Result` when the caller can reasonably react to a business outcome, such as a refusal, a lifecycle precondition, an expired command, or an operation that was already completed. The error side is a discriminated union named for the Action or capability, and contains stable application facts: no HTTP status, form field, redirect, or translated message.

Unexpected failures throw. This includes broken configuration, persistence failures, invalid persisted data, external service failures, and impossible states that indicate a bug or a corrupted workflow.

When application code creates an exception, it uses a dedicated exception class named for the failure instead of a bare `Error`. Callers and handlers identify it by its type, never by matching its message. It carries only safe context and keeps the original `cause` when it translates an underlying failure. An existing error may be rethrown unchanged; wrapping every dependency error adds nothing.

Exceptions in `src` extend `Error` without HTTP status codes, `HttpContext`, or response handling. Adapters in `app` map `Result` values and exceptions to HTTP and Inertia behavior. In `app`, an Adonis custom exception may implement its own `handle` and `report` methods when handling belongs to that exception, and the HTTP exception handler may translate a core exception by type. Neither moves HTTP behavior into `src`, nor replaces an expected business `Result` with an exception. See [Adonis custom exceptions](https://docs.adonisjs.com/guides/basics/exception-handling#custom-exceptions).

Every entry point has an exception handling boundary. HTTP requests use Adonis's global handler, with its default reporting and 500 response for unexpected exceptions. Add a type-based mapping or a self-handled Adonis exception only when a failure needs different HTTP behavior.

Queue jobs do not pass through the HTTP handler. They keep thrown errors for the queue's retry policy and report exhausted attempts through `failed(error)` with the job and domain identifiers needed for investigation. Logging and rethrowing is fine when recovery belongs to the queue, but a job must never turn a failed attempt into a success.

## Consequences

Expected business refusals stay visible in TypeScript signatures without turning all control flow into a functional pipeline. Domain objects may still throw when called in an impossible state.

Turning an exception into a returned `Result` requires reviewing callers, transaction rollbacks, job retries, and reporting: a returned error must not commit a transaction that the exception rolled back, nor mark a failed job as completed.

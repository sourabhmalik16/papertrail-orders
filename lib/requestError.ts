/** An error whose message is safe and useful to show to the person who caused it. */
export class RequestError extends Error {
  constructor(
    readonly status: 400 | 404 | 409,
    message: string,
  ) {
    super(message);
  }
}

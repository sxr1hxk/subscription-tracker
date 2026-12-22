export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function notFound(req, res) {
  res.status(404).json({ message: 'Not found' });
}

export function handleError(error, req, res, next) {
  if (error.name === 'ValidationError') {
    const errors = Object.fromEntries(
      Object.entries(error.errors).map(([field, { name, message }]) => [
        field,
        name === 'CastError' ? 'This value is not valid' : message,
      ]),
    );
    return res.status(400).json({ message: 'Please check the form', errors });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid subscription id' });
  }

  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
}

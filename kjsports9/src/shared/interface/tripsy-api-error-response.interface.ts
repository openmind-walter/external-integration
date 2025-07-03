interface TripsyApiError {
    status: number;
    title: string;
    detail: string;
  }

  interface TripsyApiErrorResponse {
    errors: TripsyApiError[];
  }
// A student's sign-up to an event (data from json-server /registrations)
export interface Registration {
  id?: string; // set by json-server on POST
  eventId: string;
  fullName: string;
  email: string;
  phone: string;
  level: string;
  createdAt: string;
}

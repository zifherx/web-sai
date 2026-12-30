/** Mensaje de error del API (`{ message }`) a partir de un error de axios. */
export function getApiErrorMessage(error: unknown): string | undefined {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } })
      .response
    return response?.data?.message
  }
  return error instanceof Error ? error.message : undefined
}

export function getApiStatus(error: unknown): number | undefined {
  if (error && typeof error === "object" && "response" in error) {
    return (error as { response?: { status?: number } }).response?.status
  }
  return undefined
}

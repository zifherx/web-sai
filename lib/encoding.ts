export const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  const uint8 = new Uint8Array(buffer)
  const CHUNK = 8192 // 8KB — bien por debajo del límite
  let binary = ""

  for (let i = 0; i < uint8.length; i += CHUNK) {
    const slice = uint8.subarray(i, i + CHUNK)
    binary += String.fromCharCode(...slice) // spread de 8KB → seguro
  }

  return btoa(binary)
}

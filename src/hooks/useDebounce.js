import { useEffect, useState } from 'react'

// useDebounce — bir değerin "durulmasını" bekler.
// Kullanıcı yazmayı bıraktıktan `delay` ms sonra yeni değeri döndürür.
// Böylece her tuş vuruşunda değil, yazma bitince tek bir API isteği atılır.
function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    // Kullanıcı süre dolmadan tekrar yazarsa eski zamanlayıcı iptal edilir
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}

export default useDebounce

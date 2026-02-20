import axios from "axios"

export const fetchJson = async (url) => {
  let res = await axios.get(url)
  return res.data
}

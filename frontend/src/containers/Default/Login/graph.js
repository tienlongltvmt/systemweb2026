import { graphConfig } from "../../../authConfig";
import { setTokenAzure } from "@commons/storage";

export async function callMsGraph(accessToken) {
  // eslint-disable-next-line no-undef
  const headers = new Headers();
  const bearer = `Bearer ${accessToken}`;
  setTokenAzure(accessToken);
  headers.append("Authorization", bearer);

  const options = {
    method: "GET",
    headers: headers,
  };

  // eslint-disable-next-line no-undef
  return true;
}

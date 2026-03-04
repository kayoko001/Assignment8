import { fetchItem } from 'ochre-sdk';

export async function load({ params, fetch }) {
  const uuid = params.uuid;
  if (!uuid) throw new Error('Missing uuid');

  const { error, item } = await fetchItem(uuid, 'spatialUnit');
  if (error !== null) throw new Error('Response failed');

  const apiUrl = `https://ochre.lib.uchicago.edu/ochre/v2/ochre.php?uuid=${uuid}&format=json`;
  const res = await fetch(apiUrl);
  if (!res.ok) throw new Error('REST fetch failed');

  const restJson = await res.json();
  return { item, restJson };
}


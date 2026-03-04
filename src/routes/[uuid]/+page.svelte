<script lang="ts">
  import type { SpatialUnit } from 'ochre-sdk';
  import { getPropertyValueByLabel } from 'ochre-sdk';

  const { data } = $props<{ data: { item: SpatialUnit; restJson: any } }>();
  const item = data.item;

  // title 
  function asText(x: any) { //receiving x and giving back as string
  return typeof x === 'string'
    ? x
    : x?.content?.string ?? x?.content ?? '';
}

const title = asText(item?.identification?.label) || 'Item';

  // properties: root + observations 
  const rootProps = (item as any)?.properties ?? [];
  const obsProps = Array.isArray((item as any)?.observations)
    ? (item as any).observations.flatMap((o: any) => o?.properties ?? []) //Extract all properties inside the observations and combine them into a single array 
    : [];
  const allProps = [...rootProps, ...obsProps]; //"..." extracts the contents of the arrays and combine them into a single array.

  function get(label: string): string {
    try {
      const v = getPropertyValueByLabel(allProps as any, label);
      return (typeof v === 'string' ? v : String(v ?? '')).trim();
    } catch {
      return '';
    }
  }

  //Use ONLY the direct image href from REST JSON
  const rest = data.restJson?.result?.ochre;

//Needed to incert this block to ensure to retreive correct imgURL as I failed to retreive image without this
  function normalizePreviewHref(href: string): string {
    if (!href) return '';
    const h = href.trim();
    // fix "&preview" missing "?"
    if (!h.includes('?') && h.includes('&preview')) return h.replace('&preview', '?preview');
    return h;
  }

  const imgUrl = normalizePreviewHref(
    rest?.spatialUnit?.image?.href ??
      rest?.spatialUnit?.observations?.observation?.links?.resource?.image?.href ??
      ''
  );

  let imgBroken = $state(false);

  const fields = [
    'Museum Number',
    'Publication',
    'KTU',
    'Size',
    'Material',
    'Classification',
    'Associated text',
    'Full TEO Findspot',
    'Script',
    'Language',
    'Object type'
  ] as const;

  const subtitle = [get('Object type'), get('Script') || get('Language')].filter(Boolean).join(', '); //filter deletes the empty value and join combines the value of array as string array 
</script>

<main class="min-h-screen bg-white text-slate-900">
  <div class="mx-auto max-w-5xl px-6 py-10">
    <a href="/" class="text-sm text-slate-500 hover:text-slate-700">← Back to list</a>

    <section class="mt-6 rounded-2xl border bg-white p-10 shadow-sm">
      <h1 class="text-center text-5xl font-extrabold tracking-tight">{title}</h1>

      {#if subtitle}
        <p class="mt-4 text-center text-lg text-slate-600">{subtitle}</p>
      {/if}

      <div class="mt-8 flex justify-center">
        {#if imgUrl && !imgBroken}
          <img
            src={imgUrl}
            alt={title}
            class="max-h-[340px] w-auto rounded-md object-contain"
            loading="lazy"
            onerror={() => (imgBroken = true)}
          />
        {:else}
          <div class="text-sm text-slate-500">[ No image available ]</div>
        {/if}
      </div>

      <div class="mx-auto mt-10 max-w-2xl space-y-3 text-sm">
        {#each fields as key}
          {#if get(key)}
            <div class="flex gap-3">
              <div class="w-44 font-semibold text-slate-800">{key}:</div>
              <div class="flex-1 text-slate-700">{get(key)}</div>
            </div>
          {/if}
        {/each}
      </div>
    </section>
  </div>
</main>
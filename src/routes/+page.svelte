<script lang="ts">
  import type { SpatialUnit } from 'ochre-sdk';
  import { getUniquePropertyLabels, getPropertyValueByLabel } from 'ochre-sdk';
  import { filterProperties } from 'ochre-sdk';

  import { MapLibre, DefaultMarker } from 'svelte-maplibre';

  import * as Table from '$lib/components/ui/table';

  const { data } = $props<{ data: { set: any } }>();
  const set = data.set;
  const spatialUnits: SpatialUnit[] = (set?.items ?? []) as SpatialUnit[];

  // Title and description
  const setTitle: string = set?.identification?.label ?? 'OCHRE Set';
  const setDescription: string = set?.description ?? '';

  // Table headings
  const propertyLabels: string[] = getUniquePropertyLabels(spatialUnits[0]!.properties);

  // Search input
  let search = $state('');

  //Filter
    let filteredData = $derived(
    search === ''
        ? spatialUnits //display all the units if the serach input is empty
        : spatialUnits.filter((unit) => {
            const value = search.trim(); //get rid of unnecessary margin the user input 

            // filter Name 
            const name = unit.identification?.label ?? '';
            const nameMatch = name.toLowerCase().includes(value.toLowerCase()); //See if Name includes the search input? e.g. name = "Bronze Vessel", value = "bronze"

            // filter properties 
            const propsMatch = unit.properties.some((prop) =>
            filterProperties(
                prop,
                { label: 'all fields', value }, 
                { includeNestedProperties: true } 
            )
            );

            return nameMatch || propsMatch; //call back when either one is true
        })
    );

  // Map marker
  function getPointCoords(item: SpatialUnit): any[] { //define type of value to get called back as any[]
    const coords = (item.coordinates ?? []) as any[]; //if coordinates is null / undefined, use empty []
    return coords.filter(
      (c) =>
        c?.type === 'point' && //only use 'point'
        typeof c?.longitude === 'number' && //check if longtitude is number 
        typeof c?.latitude === 'number' //check if latitude is number 
    );
  }
</script>

<main class="min-h-screen bg-white text-slate-900">
  <div class="mx-auto max-w-6xl px-6 py-10">
    <header class="mb-6">
      <h1 class="text-3xl font-semibold tracking-tight">{setTitle}</h1>

      {#if setDescription}
        <p class="mt-2 max-w-3xl text-slate-600">{setDescription}</p>
      {/if}

      <p class="mt-2 text-sm text-slate-500">
        Showing {filteredData.length} of {spatialUnits.length} objects
      </p>
    </header>

    <!-- Map -->
    <div class="mb-8 overflow-hidden rounded-xl border bg-white shadow-sm">
      <div class="p-4">
        <MapLibre
          zoom={4}
          center={[33.9292, 36.0369]}
          class="h-[400px] w-full rounded-lg"
          style="https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json"
        >
          {#each filteredData as item (item.uuid)} <!--item.uuid is key of item-->
            {#each getPointCoords(item) as coord}
              <DefaultMarker lngLat={[coord.longitude, coord.latitude]} />
            {/each}
          {/each}
        </MapLibre>
      </div>
    </div>

    <!-- Single filter input -->
    <div class="mb-8">
      <input
        type="text"
        placeholder="Filter by name, object type, and material"
        class="h-11 w-full max-w-md rounded-md border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-slate-400"
        bind:value={search}
      />
      <p class="mt-2 text-xs text-slate-500">
        Filters the map and table by name, object type, or material.
      </p>
    </div>

    <!-- Table, colspan makes the cell span the full width of the table--> 
    <section>
      <h2 class="mb-4 text-2xl font-semibold">Objects</h2>

      {#if spatialUnits.length === 0}
        <div class="rounded-xl border bg-white p-6 text-slate-600">
          No items returned from the set.
        </div>
      {:else}
        <div class="overflow-x-auto rounded-xl border bg-white">
          <Table.Root>
            <Table.Header>
              <Table.Row>
                <Table.Head class="min-w-[260px]">Name</Table.Head>

                {#each propertyLabels as label}
                  <Table.Head class="min-w-[160px]">{label}</Table.Head>
                {/each}
              </Table.Row>
            </Table.Header>

    
            <Table.Body>
              {#if filteredData.length === 0}
                <Table.Row>
                  <Table.Cell
                    colspan={1 + propertyLabels.length}  
                    class="py-8 text-center text-slate-500"
                  >
                    No matching results.
                  </Table.Cell>
                </Table.Row>
              {:else}
                {#each filteredData as item (item.uuid)}
                  <Table.Row>
                    <Table.Cell class="font-medium">
                      <a class="text-blue-600 hover:underline" href={`/${item.uuid}`}>
                        {item.identification?.label ?? '[ Unnamed item ]'}
                      </a>
                    </Table.Cell>

                    {#each propertyLabels as label}
                      <Table.Cell class="text-slate-700">
                        {getPropertyValueByLabel(item.properties, label) ?? ''}
                      </Table.Cell>
                    {/each}
                  </Table.Row>
                {/each}
              {/if}
            </Table.Body>
          </Table.Root>
        </div>
      {/if}
    </section>
  </div>
</main>
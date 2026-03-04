import { fetchItem } from 'ochre-sdk';

export async function load() {
  // Retrieve a composed set of items using the SDK helper function [cite: 194, 258-268]
    const { error, item: set } = await fetchItem<"set", "spatialUnit">(
        '240e6e06-9d05-4210-aa83-f4190639886d',
        'set'
    );
    
    if (error !== null) {
        throw new Error('Response failed!'); 
    }
    
    return { set }}

export class Xbox {
  // Get partial title information from title ID
  async GetGameFromTitleID(title_id) {
    const _title_id = title_id.replace('0x', '');

    const host_url = `https://dbox.tools/api/title_ids/${_title_id.toUpperCase()}`;

    try {
      const response = await fetch(host_url, {
        method: 'GET',
        headers: {
          'User-Agent': 'DiscordBot (https://supitstom.net, 1.0)'
        }
      });

      if (!response.ok) return undefined;

      const request = await response.json();

      console.log(`[XboxService]: Completed GET to ${host_url}`);

      if (request?.detail === 'Not Found') return undefined;

      return request;
    } catch (err) {
      console.error(err);
      return undefined;
    }
  }

  // Get detailed information for a marketplace product
  async GetMarketplaceProduct(product_id) {
    const host_url = `https://dbox.tools/api/marketplace/products/${product_id}`;

    try {
      const response = await fetch(host_url, {
        method: 'GET',
        headers: {
          'User-Agent': 'DiscordBot (https://supitstom.net, 1.0)'
        }
      });

      if (!response.ok) return undefined;

      const request = await response.json();

      console.log(`[XboxService]: Completed GET to ${host_url}`);

      if (request?.detail === 'Not Found') return undefined;

      return request;
    } catch (err) {
      console.error(err);
      return undefined;
    }
  }

  // Get children from a parent marketplace product
  async GetMarketplaceProductAddons(product_id) {
    const host_url = `https://dbox.tools/api/marketplace/products/${product_id}/children?product_type=8`;

    try {
      const response = await fetch(host_url, {
        method: 'GET',
        headers: {
          'User-Agent': 'DiscordBot (https://supitstom.net, 1.0)'
        }
      });

      if (!response.ok) return undefined;

      const request = await response.json();

      console.log(`[XboxService]: Completed GET to ${host_url}`);

      if (request?.detail === 'Not Found') return undefined;

      return request;
    } catch (err) {
      console.error(err);
      return undefined;
    }
  }

  // Used for Command AutoComplete
  async GetGameTitleIdFromSearch(search_query) {
    let search_limit = 25
    const host_url = `https://dbox.tools/api/title_ids/?name=${search_query}&system=XBOX360&limit=${search_limit}&offset=0`;

    const options = {
      method: 'GET',
      headers: {
        'User-Agent': 'DiscordBot (https://supitstom.net, 1.0)'
      }
    };

    const request = await fetch(`${host_url}`, options)
      .then(response => response.json())
      .then(response => { console.log(`[XboxService]: Completed GET to ${host_url}`); return response; })
      .catch(err => console.error(err));

    return request;
  }
}

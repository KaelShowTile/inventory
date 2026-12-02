import { createClient } from '@libsql/client/web';

const tursoClient = createClient({
  url: "libsql://showtile-db-showtile.aws-ap-northeast-1.turso.io",
  authToken: "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTA3NDU0MDgsImlkIjoiMDFhMGYwYmEtZDYwMS03ZWZjLWFkMmUtYjI0NzZlZWM2YWQwIiwia2lkIjoiWlBSLWhXSXpyX25iX3EwaThBSkVZSGdwaER5VTRBbmFzeDdGNFhNNFFwUSIsInJpZCI6IjFjNGMyNmU4LTgzN2MtNGQ2Ny05MGU4LWQ1YTQzYzNkZGYxYSJ9.Y4FyEvat9GjizRt-uqKPvI4yhijAFd29GjBcqhIsKh90OQ5AEvpZx1Hm0GBcQ0NSNIqX7smgh-ayQ7a4g8ddAQ"
});

//admin UI
const ADMIN_HTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Tile Inventory Mapping Admin</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css">
    <link rel="stylesheet" href="https://cdn.datatables.net/1.13.6/css/dataTables.bootstrap5.min.css">
    <style> body { background-color: #f8f9fa; } .container-fluid { padding: 20px; } tr th.sorting{max-width: 300px; min-width: 75px; width: auto !important; vertical-align: middle; font-size: 14px; padding: 10px 15px 10px 15px !important;} table.dataTable tbody tr{font-size: 14px;}tr th.sorting.small-col{min-width: 50px;}table.dataTable thead>tr>th.sorting:before, table.dataTable thead>tr>th.sorting:after{right: auto !important; left: 0 !important;}tr th.sorting.button-col{min-width: 100px;}</style>
</head>
<body>
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
        <div class="container-fluid" style="padding: 3px 20px 0;">
            <a class="navbar-brand" style="margin-right:50px;margin-bottom: 3px;" href="/admin">ST Inventory Admin</a>
            <div class="collapse navbar-collapse">
                <ul class="navbar-nav me-auto">
                    <li class="nav-item"><a class="nav-link active" href="/admin">Products</a></li>
                    <li class="nav-item"><a class="nav-link" href="/admin/settings">Settings</a></li>
                    <li class="nav-item"><a class="nav-link" href="/admin/logs">Logs</a></li>
                </ul>
                <ul class="navbar-nav">
                    <li class="nav-item"><a class="btn btn-danger" href="/logout">Logout</a></li>
                </ul>
            </div>
        </div>
    </nav>
    <div class="container-fluid">
        <div class="d-flex justify-content-between align-items-center mb-3" style="margin-bottom: 30px !important; padding-bottom: 8px; border-bottom: 2px dashed #eee;">
            <h2 style="margin-bottom: 0;">SKU MAPPING</h2>
            <button id="syncWebsitesBtn" class="btn btn-success">Sync Inventory to Websites</button>
        </div>
        <table id="productsTable" class="table table-striped" style="width:100%">
            <thead>
                <tr>
                    <th>SKU</th>
                    <th class="large-col">Name</th>
                    <th class="small-col">Stock</th>
                    <th class="small-col">RRP</th>
                    <th class="small-col">MPB</th>
                    <th class="small-col">PCS</th>
                    <th class="small-col">BRP</th>
                    <th class="small-col">Backorder</th>
                    <th class="small-col">InStock</th>
                    <th>Update Date</th>
                    <th class="large-col">CHT Name</th>
                    <th class="large-col">GTO Name</th>
                    <th class="large-col">CHT Shopify Name</th>
                    <th class="button-col">Action</th>
                </tr>
            </thead>
            <tbody>
                
            </tbody>
        </table>
    </div>

    <!-- Edit Mapping Modal -->
    <div class="modal fade" id="editModal" tabindex="-1">
        <div class="modal-dialog">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Map Product: <span id="modalSkuDisplay" class="fw-bold"></span></h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    <form id="mappingForm">
                        <input type="hidden" id="modalSku">
                        <div class="mb-3 position-relative">
                            <label class="form-label">CHT Product Mapping</label>
                            <input type="text" class="form-control" id="chtSearch" autocomplete="off" placeholder="Search CHT product...">
                            <input type="hidden" id="chtId">
                            <div id="chtSuggestions" class="list-group position-absolute w-100 shadow" style="z-index: 1000; display: none; max-height: 200px; overflow-y: auto;"></div>
                        </div>
                        <div class="mb-3 position-relative">
                            <label class="form-label">GTO Product Mapping</label>
                            <input type="text" class="form-control" id="gtoSearch" autocomplete="off" placeholder="Search GTO product...">
                            <input type="hidden" id="gtoId">
                            <div id="gtoSuggestions" class="list-group position-absolute w-100 shadow" style="z-index: 1000; display: none; max-height: 200px; overflow-y: auto;"></div>
                        </div>
                        <div class="mb-3 position-relative">
                            <label class="form-label">CHT Shopify Variant Mapping</label>
                            <input type="text" class="form-control" id="shopifySearch" autocomplete="off" placeholder="Search Shopify product or variant...">
                            <input type="hidden" id="shopifyId">
                            <input type="hidden" id="shopifyInventoryItemId">
                            <div id="shopifySuggestions" class="list-group position-absolute w-100 shadow" style="z-index: 1000; display: none; max-height: 200px; overflow-y: auto;"></div>
                        </div>
                    <div class="mb-3 form-check">
                        <input type="checkbox" class="form-check-input" id="backorderCheck">
                        <label class="form-check-label" for="backorderCheck">Backorder is available</label>
                    </div>
                    <div class="mb-3 form-check">
                        <input type="checkbox" class="form-check-input" id="forceInStockCheck">
                        <label class="form-check-label" for="forceInStockCheck">Force In Stock</label>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    <button type="button" class="btn btn-primary" id="saveMappingBtn">Save Mapping</button>
                </div>
            </div>
        </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.7.0.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/js/bootstrap.bundle.min.js"></script>
    <script src="https://cdn.datatables.net/1.13.6/js/jquery.dataTables.min.js"></script>
    <script src="https://cdn.datatables.net/1.13.6/js/dataTables.bootstrap5.min.js"></script>
    
    <script>
        $(document).ready(function() {
            // init databse table
            const table = $('#productsTable').DataTable({
                ajax: {
                    url: '/api/products', 
                    dataSrc: 'data'
                },
                columns: [
                    { data: 'sku' },
                    { data: 'name' },
                    { data: 'stock' },
                    { data: 'rrp' },
                    { data: 'mpb' },
                    { data: 'pcs' },
                    { data: 'brp' },
                    { 
                        data: 'backorder',
                        render: function(data) { return data ? '<input type="checkbox" disabled checked>' : '<input type="checkbox" disabled>'; }
                    },
                    { 
                        data: 'force_in_stock',
                        render: function(data) { return data ? '<input type="checkbox" disabled checked>' : '<input type="checkbox" disabled>'; }
                    },
                    { data: 'updated_at' },
                    { data: 'cht_product_name', defaultContent: '' },
                    { data: 'gto_product_name', defaultContent: '' },
                    { data: 'cht_shopify_product_name', defaultContent: '' },
                    { 
                        data: null,
                        render: function(data, type, row) {
                            return '<button class="btn btn-sm btn-primary edit-btn" ' +
                                   'data-sku="'+row.sku+'" ' +
                                   'data-cht-id="'+(row.cht_product_id || '')+'" ' +
                                   'data-cht-name="'+(row.cht_product_name || '')+'" ' +
                                   'data-gto-id="'+(row.gto_product_id || '')+'" ' +
                                   'data-gto-name="'+(row.gto_product_name || '')+'" ' +
                                   'data-shopify-id="'+(row.cht_shopify_product_id || '')+'" ' +
                                   'data-shopify-name="'+(row.cht_shopify_product_name || '')+'" ' +
                                   'data-shopify-inventory-item-id="'+(row.cht_shopify_inventory_item_id || '')+'" ' +
                                   'data-backorder="'+(row.backorder ? 1 : 0)+'" ' +
                                   'data-force-in-stock="'+(row.force_in_stock ? 1 : 0)+'">Edit</button>' +
                                   '<button class="btn btn-sm btn-danger delete-btn ms-1" data-sku="'+row.sku+'">Delete</button>';
                        }
                    }
                ]
            });
            
            // Autocomplete Setup
            function setupAutocomplete(site, searchInputId, idInputId, suggestionsId, extraDataInputId) {
                let timer;
                $('#'+searchInputId).on('input', function() {
                    $('#'+idInputId).val(''); // Clear ID if user starts typing manually to prevent saving invalid mappings
                    if (extraDataInputId) $('#'+extraDataInputId).val('');
                    clearTimeout(timer);
                    const keyword = $(this).val();
                    if(keyword.length < 2) { $('#'+suggestionsId).hide(); return; }
                    
                    timer = setTimeout(() => {
                        $.get('/api/mapping/search?site='+site+'&keyword='+encodeURIComponent(keyword), function(res) {
                            const container = $('#'+suggestionsId);
                            container.empty().show();
                            if(res.data && res.data.length > 0) {
                                res.data.forEach(item => {
                                    container.append('<button type="button" class="list-group-item list-group-item-action" data-id="'+item.id+'" data-name="'+item.name.replace(/"/g, '&quot;')+'" data-inventory-item-id="'+(item.inventory_item_id || '')+'">'+item.name+'</button>');
                                });
                            } else {
                                container.append('<div class="list-group-item text-muted">No results found</div>');
                            }
                        }).fail(function(xhr) {
                            const container = $('#'+suggestionsId);
                            let errMsg = 'Search failed';
                            if (xhr.responseJSON) {
                                errMsg = xhr.responseJSON.error || errMsg;
                                if (xhr.responseJSON.details) {
                                    const d = typeof xhr.responseJSON.details === 'object' ? JSON.stringify(xhr.responseJSON.details) : xhr.responseJSON.details;
                                    errMsg += ': ' + d;
                                }
                            }
                            container.empty().show().append('<div class="list-group-item list-group-item-danger py-2" style="font-size:0.85rem;">' + $('<div>').text(errMsg).html() + '</div>');
                        });
                    }, 300);
                });

                $('#'+suggestionsId).on('click', '.list-group-item-action', function() {
                    $('#'+searchInputId).val($(this).data('name'));
                    $('#'+idInputId).val($(this).data('id'));
                    if (extraDataInputId) $('#'+extraDataInputId).val($(this).data('inventory-item-id'));
                    $('#'+suggestionsId).hide();
                });

                $(document).on('click', function(e) {
                    if(!$(e.target).closest('#'+searchInputId+', #'+suggestionsId).length) { $('#'+suggestionsId).hide(); }
                });
            }

            setupAutocomplete('cht', 'chtSearch', 'chtId', 'chtSuggestions');
            setupAutocomplete('gto', 'gtoSearch', 'gtoId', 'gtoSuggestions');
            setupAutocomplete('cht_shopify', 'shopifySearch', 'shopifyId', 'shopifySuggestions', 'shopifyInventoryItemId');

            // Open Modal
            const editModalEl = document.getElementById('editModal');
            const editModal = new bootstrap.Modal(editModalEl);
            
            $('#productsTable').on('click', '.edit-btn', function() {
                $('#modalSku').val($(this).data('sku'));
                $('#modalSkuDisplay').text($(this).data('sku'));
                $('#chtSearch').val($(this).data('cht-name'));
                $('#chtId').val($(this).data('cht-id'));
                $('#gtoSearch').val($(this).data('gto-name'));
                $('#gtoId').val($(this).data('gto-id'));
                $('#shopifySearch').val($(this).data('shopify-name'));
                $('#shopifyId').val($(this).data('shopify-id'));
                $('#shopifyInventoryItemId').val($(this).data('shopify-inventory-item-id'));
                $('#backorderCheck').prop('checked', $(this).data('backorder') == 1);
                $('#forceInStockCheck').prop('checked', $(this).data('force-in-stock') == 1);
                $('#chtSuggestions, #gtoSuggestions, #shopifySuggestions').hide();
                editModal.show();
            });

            // Save Mapping
            $('#saveMappingBtn').on('click', function() {
                const btn = $(this);
                btn.prop('disabled', true).text('Saving...');
                const payload = {
                    sku: $('#modalSku').val(),
                    cht_product_id: $('#chtId').val() || null,
                    cht_product_name: $('#chtId').val() ? $('#chtSearch').val() : null, // Only save name if a valid ID is selected
                    gto_product_id: $('#gtoId').val() || null,
                    gto_product_name: $('#gtoId').val() ? $('#gtoSearch').val() : null,
                    cht_shopify_product_id: $('#shopifyId').val() || null,
                    cht_shopify_product_name: $('#shopifyId').val() ? $('#shopifySearch').val() : null,
                    cht_shopify_inventory_item_id: $('#shopifyId').val() ? ($('#shopifyInventoryItemId').val() || null) : null,
                    backorder: $('#backorderCheck').is(':checked'),
                    force_in_stock: $('#forceInStockCheck').is(':checked')
                };
                
                $.ajax({
                    url: '/api/products/map',
                    type: 'POST',
                    contentType: 'application/json',
                    data: JSON.stringify(payload),
                    success: function() {
                        bootstrap.Modal.getInstance(editModalEl).hide();
                        table.ajax.reload(null, false); // Reload table without resetting pagination
                    },
                    error: function(err) {
                        alert('Error saving mapping: ' + (err.responseJSON ? err.responseJSON.error : 'Unknown error'));
                    },
                    complete: function() {
                        btn.prop('disabled', false).text('Save Mapping');
                    }
                });
            });

            // Sync Inventory to Websites
            $('#syncWebsitesBtn').on('click', function() {
                const btn = $(this);
                btn.prop('disabled', true).text('Syncing...');
                $.ajax({
                    url: '/api/sync-websites',
                    type: 'POST',
                    success: function(res) {
                        let msg = 'Sync completed!\\n\\n';
                        if (res.details.cht) msg += 'CHT: ' + (res.details.cht.ok ? 'Success (' + res.details.cht.updated + ' products updated)' : 'Failed: ' + (res.details.cht.error || 'Skipped')) + '\\n';
                        if (res.details.gto) msg += 'GTO: ' + (res.details.gto.ok ? 'Success (' + res.details.gto.updated + ' products updated)' : 'Failed: ' + (res.details.gto.error || 'Skipped')) + '\\n';
                        if (res.details.cht_shopify) msg += 'CHT Shopify: ' + (res.details.cht_shopify.ok ? 'Success (' + res.details.cht_shopify.updated + ' variants updated)' : 'Failed: ' + (res.details.cht_shopify.error || 'Skipped'));
                        alert(msg);
                    },
                    error: function(err) {
                        alert('Error syncing: ' + (err.responseJSON ? err.responseJSON.error : 'Unknown error'));
                    },
                    complete: function() {
                        btn.prop('disabled', false).text('Sync Inventory to Websites');
                    }
                });
            });

            // Delete Single Product
            $('#productsTable').on('click', '.delete-btn', function() {
                const sku = $(this).data('sku');
                if (confirm('Are you sure you want to delete SKU: ' + sku + '?')) {
                    const btn = $(this);
                    btn.prop('disabled', true).text('...');
                    $.ajax({
                        url: '/api/products',
                        type: 'DELETE',
                        contentType: 'application/json',
                        data: JSON.stringify({ sku: sku }),
                        success: function() {
                            table.ajax.reload(null, false);
                        },
                        error: function(err) {
                            alert('Error deleting product: ' + (err.responseJSON ? err.responseJSON.error : 'Unknown error'));
                            btn.prop('disabled', false).text('Delete');
                        }
                    });
                }
            });
        });
    </script>
</body>
</html>
`;

const SETTINGS_HTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Settings - Inventory Mapping</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css">
    <style> body { background-color: #f8f9fa; } .container-fluid { padding: 20px; } .settings-container { max-width: 800px; margin: 0 auto; } .form-label{font-size: 0.85rem; margin-bottom: 2px; color: #999; letter-spacing: 0.2px;} input.form-control{background-color: #eee;} input.form-control:focus{box-shadow: 0 0 0 1px rgba(13, 110, 253, .25);}</style>
</head>
<body>
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
        <div class="container-fluid" style="padding: 3px 20px 0;">
            <a class="navbar-brand" style="margin-right:50px;margin-bottom: 3px;" href="/admin">ST Inventory Admin</a>
            <div class="collapse navbar-collapse">
                <ul class="navbar-nav me-auto">
                    <li class="nav-item"><a class="nav-link" href="/admin">Products</a></li>
                    <li class="nav-item"><a class="nav-link active" href="/admin/settings">Settings</a></li>
                    <li class="nav-item"><a class="nav-link" href="/admin/logs">Logs</a></li>
                </ul>
                <ul class="navbar-nav">
                    <li class="nav-item"><a class="btn btn-danger" href="/logout">Logout</a></li>
                </ul>
            </div>
        </div>
    </nav>

    <div class="settings-container bg-white p-4 rounded shadow-sm">
        <h2 class="mb-4" style="margin-bottom: 30px !important; padding-bottom: 15px; border-bottom: 2px dashed #eee;">System Settings</h2>
        <div id="alertBox" class="alert d-none"></div>
        <form id="settingsForm">
            <h5 class="mt-4 pb-2">CHT Website API</h5>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label class="form-label">Endpoint URL</label>
                    <input type="url" class="form-control" name="cht_endpoint" placeholder="https://cht.example.com/wp-json/wc/v3/...">
                </div>
                <div class="col-md-6">
                    <label class="form-label">API Key / Secret</label>
                    <input type="text" class="form-control" name="cht_api_key">
                </div>
                <div class="col-md-12 mt-3">
                    <label class="form-label">Products JSON URL</label>
                    <input type="url" class="form-control" name="cht_products_json_url" placeholder="https://cht.example.com/.../products.json">
                </div>
            </div>

            <h5 class="mt-4 pb-2">GTO Website API</h5>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label class="form-label">Endpoint URL</label>
                    <input type="url" class="form-control" name="gto_endpoint" placeholder="https://gto.example.com/wp-json/wc/v3/...">
                </div>
                <div class="col-md-6">
                    <label class="form-label">API Key / Secret</label>
                    <input type="text" class="form-control" name="gto_api_key">
                </div>
                <div class="col-md-12 mt-3">
                    <label class="form-label">Products JSON URL</label>
                    <input type="url" class="form-control" name="gto_products_json_url" placeholder="https://gto.example.com/.../products.json">
                </div>
            </div>

            <h5 class="mt-4 pb-2">CHT Shopify API (Dev Dashboard / Client Credentials)</h5>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label class="form-label">Shopify Store Domain</label>
                    <input type="text" class="form-control" name="shopify_store_domain" placeholder="your-store.myshopify.com">
                </div>
                <div class="col-md-6">
                    <label class="form-label">Location ID</label>
                    <input type="text" class="form-control" name="shopify_location_id" placeholder="e.g. 89234567890">
                </div>
                <div class="col-md-6 mt-3">
                    <label class="form-label">Client ID</label>
                    <input type="text" class="form-control" name="shopify_client_id" placeholder="Shopify App Client ID">
                </div>
                <div class="col-md-6 mt-3">
                    <label class="form-label">Client Secret</label>
                    <input type="password" class="form-control" name="shopify_client_secret" placeholder="shpss_...">
                </div>
                <div class="col-md-12 mt-3">
                    <div class="d-flex align-items-center justify-content-between bg-light p-2 px-3 rounded border">
                        <div id="shopifyTokenStatus" class="small text-muted">Token Status: Checking...</div>
                        <button type="button" class="btn btn-sm btn-outline-primary" id="testShopifyTokenBtn">Test &amp; Refresh Token</button>
                    </div>
                </div>
            </div>

            <button type="submit" class="btn btn-primary mt-3" id="saveBtn">Save Settings</button>
        </form>

        <h5 class="mt-5 border-bottom pb-2">Export / Import Products</h5>
        <div class="row mb-3 align-items-center">
            <div class="col-md-8">
                <p class="text-muted mb-0"><small>Export all products to CSV, or import a CSV to bulk update/add products. (Website inventory will NOT be synced automatically during import)</small></p>
            </div>
            <div class="col-md-4 text-end">
                <button type="button" class="btn btn-secondary me-2" id="exportCsvBtn">Export CSV</button>
                <button type="button" class="btn btn-primary" id="importCsvBtn">Import CSV</button>
                <input type="file" id="csvFileInput" accept=".csv" style="display: none;">
            </div>
        </div>

        <h5 class="mt-5 border-bottom pb-2 text-danger">Delete All Records?</h5>
        <div class="row mb-3 align-items-center">
            <div class="col-md-8">
                <p class="text-muted mb-0"><small>This will permanently remove all product records from the database. This action cannot be undone.</small></p>
            </div>
            <div class="col-md-4 text-end">
                <button type="button" class="btn btn-danger" id="deleteAllBtn">Delete All</button>
            </div>
        </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.7.0.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js"></script>
    <script>
        $(document).ready(function() {
            function renderTokenStatus(hasToken, expiresAt) {
                const el = $('#shopifyTokenStatus');
                const expMs = Number(expiresAt || 0);
                if (hasToken && expMs > Date.now()) {
                    el.removeClass('text-muted text-warning text-danger').addClass('text-success')
                      .text('Token Status: Active (valid until ' + new Date(expMs).toLocaleString() + ')');
                } else if (hasToken && expMs > 0) {
                    el.removeClass('text-muted text-success text-danger').addClass('text-warning')
                      .text('Token Status: Expired at ' + new Date(expMs).toLocaleString() + ' (will auto-refresh on next sync)');
                } else {
                    el.removeClass('text-success text-warning text-danger').addClass('text-muted')
                      .text('Token Status: Not fetched yet (click Test & Refresh Token or wait for next sync)');
                }
            }

            function loadSettings() {
                $.get('/api/settings', function(res) {
                    if(res.data) {
                        for(const key in res.data) { $('[name="'+key+'"]').val(res.data[key]); }
                        renderTokenStatus(res.data.shopify_has_token, res.data.shopify_token_expires_at);
                    }
                });
            }
            loadSettings();

            $('#settingsForm').on('submit', function(e) {
                e.preventDefault();
                $('#saveBtn').prop('disabled', true).text('Saving...');
                const formData = {};
                $(this).serializeArray().forEach(item => formData[item.name] = item.value);
                $.ajax({ url: '/api/settings', type: 'POST', contentType: 'application/json', data: JSON.stringify(formData), success: function() { $('#alertBox').removeClass('d-none alert-danger').addClass('alert-success').text('Settings saved successfully!'); setTimeout(() => $('#alertBox').addClass('d-none'), 3000); loadSettings(); }, error: function() { $('#alertBox').removeClass('d-none alert-success').addClass('alert-danger').text('Failed to save settings.'); }, complete: function() { $('#saveBtn').prop('disabled', false).text('Save Settings'); } });
            });

            $('#testShopifyTokenBtn').on('click', function() {
                const btn = $(this);
                btn.prop('disabled', true).text('Testing...');
                const payload = {
                    shopify_store_domain: $('[name="shopify_store_domain"]').val(),
                    shopify_client_id: $('[name="shopify_client_id"]').val(),
                    shopify_client_secret: $('[name="shopify_client_secret"]').val(),
                    shopify_location_id: $('[name="shopify_location_id"]').val()
                };
                $.ajax({
                    url: '/api/shopify/test-token',
                    type: 'POST',
                    contentType: 'application/json',
                    data: JSON.stringify(payload),
                    success: function(res) {
                        renderTokenStatus(true, res.expires_at);
                        $('#alertBox').removeClass('d-none alert-danger').addClass('alert-success')
                          .text('Shopify token refreshed and saved! Prefix: ' + res.token_prefix + '..., expires at ' + new Date(res.expires_at).toLocaleString());
                        window.scrollTo(0, 0);
                    },
                    error: function(xhr) {
                        const msg = xhr.responseJSON && xhr.responseJSON.error ? xhr.responseJSON.error : 'Failed to acquire Shopify token.';
                        $('#shopifyTokenStatus').removeClass('text-muted text-success text-warning').addClass('text-danger').text('Token Error: ' + msg);
                        $('#alertBox').removeClass('d-none alert-success').addClass('alert-danger').text('Shopify Connection Failed: ' + msg);
                        window.scrollTo(0, 0);
                    },
                    complete: function() {
                        btn.prop('disabled', false).text('Test & Refresh Token');
                    }
                });
            });

            // Export CSV
            $('#exportCsvBtn').on('click', function() {
                const btn = $(this);
                btn.prop('disabled', true).text('Exporting...');
                $.get('/api/products', function(res) {
                    if(!res.data || res.data.length === 0) { alert('No products to export.'); btn.prop('disabled', false).text('Export CSV'); return; }
                    const fields = ['sku', 'name', 'stock', 'rrp', 'mpb', 'pcs', 'brp', 'updated_at', 'cht_product_id', 'cht_product_name', 'gto_product_id', 'gto_product_name', 'cht_shopify_product_id', 'cht_shopify_product_name'];
                    const csv = Papa.unparse({
                        fields: ['SKU', 'Name', 'Stock', 'RRP', 'MPB', 'PCS', 'BRP', 'Update Date', 'CHT Product ID', 'CHT Product Name', 'GTO Product ID', 'GTO Product Name', 'CHT Shopify Product ID', 'CHT Shopify Product Name'],
                        data: res.data.map(row => fields.map(f => row[f]))
                    });
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const link = document.createElement('a');
                    link.href = URL.createObjectURL(blob);
                    link.download = 'products_export_' + new Date().toISOString().slice(0,10) + '.csv';
                    link.click();
                    btn.prop('disabled', false).text('Export CSV');
                });
            });

            // Import CSV
            $('#importCsvBtn').on('click', function() { $('#csvFileInput').click(); });
            $('#csvFileInput').on('change', function(e) {
                const file = e.target.files[0];
                if(!file) return;
                $('#importCsvBtn').prop('disabled', true).text('Parsing...');
                Papa.parse(file, {
                    header: true, skipEmptyLines: true,
                    complete: function(results) {
                        const data = results.data.map(row => ({
                            sku: row['SKU'], name: row['Name'],
                            stock: row['Stock'] ? parseInt(row['Stock']) : null,
                            rrp: row['RRP'] ? parseFloat(row['RRP']) : null,
                            mpb: row['MPB'] ? parseFloat(row['MPB']) : null,
                            pcs: row['PCS'] ? parseInt(row['PCS']) : null,
                            brp: row['BRP'] ? parseFloat(row['BRP']) : null,
                            cht_product_id: row['CHT Product ID'] ? parseInt(row['CHT Product ID']) : null,
                            gto_product_id: row['GTO Product ID'] ? parseInt(row['GTO Product ID']) : null,
                            cht_shopify_product_id: row['CHT Shopify Product ID'] ? String(row['CHT Shopify Product ID']).trim() : null,
                            cht_shopify_product_name: row['CHT Shopify Product Name'] ? String(row['CHT Shopify Product Name']).trim() : null
                        })).filter(item => item.sku); // SKU is mandatory

                        if(data.length === 0) { alert('No valid rows found in CSV.'); $('#importCsvBtn').prop('disabled', false).text('Import CSV'); $('#csvFileInput').val(''); return; }
                        $('#importCsvBtn').text('Importing ' + data.length + ' rows...');
                        
                        $.ajax({
                            url: '/api/products/import', type: 'POST', contentType: 'application/json', data: JSON.stringify(data),
                            success: function(res) {
                                $('#alertBox').removeClass('d-none alert-danger').addClass('alert-success').text('Successfully imported ' + res.imported + ' products! Note: Website inventory was NOT synced automatically. Go to Products page and click Sync if needed.');
                                window.scrollTo(0,0);
                            },
                            error: function(err) {
                                $('#alertBox').removeClass('d-none alert-success').addClass('alert-danger').text('Failed to import: ' + (err.responseJSON ? err.responseJSON.error : 'Unknown error'));
                                window.scrollTo(0,0);
                            },
                            complete: function() { $('#importCsvBtn').prop('disabled', false).text('Import CSV'); $('#csvFileInput').val(''); }
                        });
                    }
                });
            });

            // Delete All Products
            $('#deleteAllBtn').on('click', function() {
                if (confirm('Are you ABSOLUTELY sure you want to DELETE ALL product records? This action cannot be undone!')) {
                    const btn = $(this);
                    btn.prop('disabled', true).text('Deleting...');
                    $.ajax({
                        url: '/api/products/all',
                        type: 'DELETE',
                        success: function() {
                            $('#alertBox').removeClass('d-none alert-danger').addClass('alert-success').text('All product records deleted successfully!');
                            setTimeout(() => $('#alertBox').addClass('d-none'), 3000);
                        },
                        error: function(err) {
                            $('#alertBox').removeClass('d-none alert-success').addClass('alert-danger').text('Failed to delete records.');
                        },
                        complete: function() {
                            btn.prop('disabled', false).text('Delete All');
                        }
                    });
                }
            });
        });
    </script>
</body>
</html>
`;

const LOGS_HTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Sync Logs - Inventory Mapping</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css">
    <style> body { background-color: #f8f9fa; } .container-fluid { padding: 20px; } </style>
</head>
<body>
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark mb-4">
        <div class="container-fluid" style="padding: 3px 20px 0;">
            <a class="navbar-brand" style="margin-right:50px;margin-bottom: 3px;" href="/admin">ST Inventory Admin</a>
            <div class="collapse navbar-collapse">
                <ul class="navbar-nav me-auto">
                    <li class="nav-item"><a class="nav-link" href="/admin">Products</a></li>
                    <li class="nav-item"><a class="nav-link" href="/admin/settings">Settings</a></li>
                    <li class="nav-item"><a class="nav-link active" href="/admin/logs">Logs</a></li>
                </ul>
                <ul class="navbar-nav">
                    <li class="nav-item"><a class="btn btn-danger" href="/logout">Logout</a></li>
                </ul>
            </div>
        </div>
    </nav>
    <div class="container-fluid">
        <div class="d-flex justify-content-between align-items-center mb-3" style="margin-bottom: 30px !important; padding-bottom: 8px; border-bottom: 2px dashed #eee;">
            <h2 style="margin-bottom: 0;">Sync Logs</h2>
        </div>
        <div class="table-responsive bg-white p-3 rounded shadow-sm">
            <table class="table table-striped" id="logsTable">
                <thead>
                    <tr>
                        <th style="width: 80px;">ID</th>
                        <th style="width: 80px;">Site</th>
                        <th style="width: 200px;">Time</th>
                        <th>Request Payload</th>
                        <th>Response Payload</th>
                    </tr>
                </thead>
                <tbody id="logsBody">
                    <tr><td colspan="5" class="text-center">Loading...</td></tr>
                </tbody>
            </table>
            
            <nav aria-label="Page navigation" class="mt-3">
              <ul class="pagination justify-content-center" id="pagination">
              </ul>
            </nav>
        </div>
    </div>
    
    <!-- Modal for showing full payload -->
    <div class="modal fade" id="payloadModal" tabindex="-1">
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="payloadModalTitle">Payload</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <pre id="payloadModalContent" style="white-space: pre-wrap; word-wrap: break-word; background: #f8f9fa; padding: 15px; border-radius: 5px;"></pre>
          </div>
        </div>
      </div>
    </div>

    <script src="https://code.jquery.com/jquery-3.7.0.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/js/bootstrap.bundle.min.js"></script>
    <script>
        $(document).ready(function() {
            let currentPage = 1;
            const limit = 10;
            
            function loadLogs(page) {
                currentPage = page;
                $.get('/api/logs?page=' + page + '&limit=' + limit, function(res) {
                    const tbody = $('#logsBody');
                    tbody.empty();
                    if (res.data && res.data.length > 0) {
                        res.data.forEach(log => {
                            const date = new Date(log.created_at + 'Z').toLocaleString();
                            const tr = $('<tr></tr>');
                            tr.append('<td>' + log.id + '</td>');
                            tr.append('<td><span class="badge bg-secondary">' + log.site.toUpperCase() + '</span></td>');
                            tr.append('<td>' + date + '</td>');
                            
                            const reqBtn = $('<button class="btn btn-sm btn-outline-primary mb-1">View Request</button>');
                            reqBtn.on('click', () => showModal('Request Payload (ID: ' + log.id + ')', log.request_payload));
                            const tdReq = $('<td></td>').append(reqBtn);
                            tr.append(tdReq);
                            
                            const resBtn = $('<button class="btn btn-sm btn-outline-info">View Response</button>');
                            resBtn.on('click', () => showModal('Response Payload (ID: ' + log.id + ')', log.response_payload));
                            const tdRes = $('<td></td>').append(resBtn);
                            tr.append(tdRes);
                            
                            tbody.append(tr);
                        });
                        renderPagination(res.total);
                    } else {
                        tbody.append('<tr><td colspan="5" class="text-center">No logs found.</td></tr>');
                        $('#pagination').empty();
                    }
                }).fail(function() {
                    $('#logsBody').html('<tr><td colspan="5" class="text-center text-danger">Failed to load logs.</td></tr>');
                });
            }
            
            function renderPagination(total) {
                const totalPages = Math.ceil(total / limit);
                const pagination = $('#pagination');
                pagination.empty();
                
                if (totalPages <= 1) return;
                
                const prevLi = $('<li class="page-item ' + (currentPage === 1 ? 'disabled' : '') + '"><a class="page-link" href="#">Previous</a></li>');
                prevLi.on('click', function(e) {
                    e.preventDefault();
                    if (currentPage > 1) loadLogs(currentPage - 1);
                });
                pagination.append(prevLi);
                
                for (let i = 1; i <= totalPages; i++) {
                    const li = $('<li class="page-item ' + (currentPage === i ? 'active' : '') + '"><a class="page-link" href="#">' + i + '</a></li>');
                    li.on('click', function(e) {
                        e.preventDefault();
                        loadLogs(i);
                    });
                    pagination.append(li);
                }
                
                const nextLi = $('<li class="page-item ' + (currentPage === totalPages ? 'disabled' : '') + '"><a class="page-link" href="#">Next</a></li>');
                nextLi.on('click', function(e) {
                    e.preventDefault();
                    if (currentPage < totalPages) loadLogs(currentPage + 1);
                });
                pagination.append(nextLi);
            }
            
            function showModal(title, content) {
                $('#payloadModalTitle').text(title);
                try {
                    const parsed = JSON.parse(content);
                    $('#payloadModalContent').text(JSON.stringify(parsed, null, 2));
                } catch(e) {
                    $('#payloadModalContent').text(content);
                }
                new bootstrap.Modal(document.getElementById('payloadModal')).show();
            }
            
            loadLogs(1);
        });
    </script>
</body>
</html>
`;

async function signCookie(email: string, secret: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `${email}:${exp}`;
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const sigHex = Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, '0')).join('');
  return `${payload}:${sigHex}`;
}

async function verifyCookie(cookie: string, secret: string) {
  try {
    const parts = cookie.split(':');
    if (parts.length !== 3) return null;
    const [email, exp, sigHex] = parts;
    if (Date.now() > parseInt(exp)) return null;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const sigBytes = new Uint8Array(sigHex.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const payload = `${email}:${exp}`;
    const isValid = await crypto.subtle.verify('HMAC', key, sigBytes, encoder.encode(payload));
    return isValid ? email : null;
  } catch (e) {
    return null;
  }
}

function getCookie(request: Request, name: string) {
  const cookieString = request.headers.get('Cookie');
  if (!cookieString) return null;
  const match = cookieString.match(new RegExp('(^|;\\s*)' + name + '=([^;]+)'));
  return match ? match[2] : null;
}

async function pushInChunks(endpoint: string, apiKey: string, payload: any[], db: any, site: string, chunkSize: number = 100) {
  let successCount = 0;
  let hasError = false;
  let lastErrorMsg = '';
  for (let i = 0; i < payload.length; i += chunkSize) {
    const chunk = payload.slice(i, i + chunkSize);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        },
        body: JSON.stringify(chunk)
      });

      const responseText = await res.text();
      let isChunkError = false;

      if (res.ok) {
        try {
          const responseJson = JSON.parse(responseText);
          if (responseJson && Array.isArray(responseJson.data)) {
            let chunkSuccess = 0;
            let chunkErrorMsgs = [];
            for (const item of responseJson.data) {
              if (item.status === 'success') {
                chunkSuccess++;
              } else {
                isChunkError = true;
                chunkErrorMsgs.push(`ID ${item.id}: ${item.reason || 'Unknown error'}`);
              }
            }
            successCount += chunkSuccess;
            if (chunkErrorMsgs.length > 0) {
              lastErrorMsg = chunkErrorMsgs.join(' | ');
              console.error(`Sync chunk partial failures: ${lastErrorMsg}`);
            }
          } else {
            successCount += chunk.length;
          }
        } catch (e: any) {
          successCount += chunk.length;
        }
      } else {
        isChunkError = true;
        hasError = true;
        lastErrorMsg = `${res.status} ${res.statusText} - ${responseText.substring(0, 150)}`;
        console.error(`Sync chunk failed: ${res.status} ${res.statusText} at ${endpoint}. Detail: ${responseText}`);
      }

      if (isChunkError) {
        hasError = true;
      }

      if (db) {
        await db.prepare("INSERT INTO sync_logs (site, request_payload, response_payload) VALUES (?1, ?2, ?3)")
          .bind(site, JSON.stringify(chunk), responseText)
          .run();
      }
    } catch (e: any) {
      hasError = true;
      lastErrorMsg = e.message;
      console.error(`Sync chunk error:`, e);
      if (db) {
        await db.prepare("INSERT INTO sync_logs (site, request_payload, response_payload) VALUES (?1, ?2, ?3)")
          .bind(site, JSON.stringify(chunk), `Error: ${e.message}`)
          .run();
      }
    }
  }

  if (db) {
    await db.prepare("DELETE FROM sync_logs WHERE id NOT IN (SELECT id FROM sync_logs ORDER BY created_at DESC, id DESC LIMIT 100)").run();
  }

  return { ok: successCount > 0, updated: successCount, hasError, error: lastErrorMsg };
}

async function sendUpdatesToQueue(queue: any, site: string, updates: any[], batchSize: number = 100) {
  for (let i = 0; i < updates.length; i += batchSize) {
    const chunk = updates.slice(i, i + batchSize);
    const messages = chunk.map(update => ({ body: { site, update } }));
    await queue.sendBatch(messages);
  }
}

const SHOPIFY_API_VERSION = '2026-10';

function cleanShopifyDomain(storeDomain: string): string {
  return (storeDomain || '').trim().replace(/^https?:\/\//i, '').split('/')[0].trim();
}

async function getShopifyAccessToken(db: any, settings: any, forceRefresh: boolean = false): Promise<{ token: string; expiresAt: number; refreshed: boolean }> {
  const cleanDomain = cleanShopifyDomain(settings.shopify_store_domain || '');
  const clientId = (settings.shopify_client_id || '').trim();
  const clientSecret = (settings.shopify_client_secret || '').trim();

  if (!cleanDomain || !clientId || !clientSecret) {
    throw new Error('Shopify Store Domain, Client ID, or Client Secret not configured in Settings');
  }

  const cachedToken = (settings.shopify_access_token || '').trim();
  const cachedExpiresAt = Number(settings.shopify_token_expires_at || 0);
  const BUFFER_MS = 5 * 60 * 1000; // 5-minute safety buffer before 24h expiry

  if (!forceRefresh && cachedToken && cachedExpiresAt > Date.now() + BUFFER_MS) {
    return { token: cachedToken, expiresAt: cachedExpiresAt, refreshed: false };
  }

  const formBody = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret
  });

  const tokenRes = await fetch(`https://${cleanDomain}/admin/oauth/access_token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Accept': 'application/json',
      'User-Agent': 'Mozilla/5.0'
    },
    body: formBody.toString()
  });

  const resText = await tokenRes.text();
  if (!tokenRes.ok) {
    let errDetail = resText.substring(0, 300);
    try {
      const errJson: any = JSON.parse(resText);
      if (errJson.error || errJson.error_description) {
        errDetail = `${errJson.error || ''} - ${errJson.error_description || ''}`.trim();
      }
    } catch (e) {}
    throw new Error(`Shopify OAuth token error (${tokenRes.status} ${tokenRes.statusText}): ${errDetail}`);
  }

  let tokenJson: any;
  try {
    tokenJson = JSON.parse(resText);
  } catch (e) {
    throw new Error(`Shopify OAuth returned invalid JSON: ${resText.substring(0, 200)}`);
  }

  const newToken = (tokenJson.access_token || '').trim();
  if (!newToken) {
    throw new Error(`Shopify OAuth response missing access_token: ${resText.substring(0, 200)}`);
  }

  const expiresInSec = Number(tokenJson.expires_in) || 86399;
  const newExpiresAt = Date.now() + expiresInSec * 1000;

  if (db) {
    const stmt = db.prepare("INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
    await db.batch([
      stmt.bind('shopify_access_token', newToken),
      stmt.bind('shopify_token_expires_at', String(newExpiresAt))
    ]);
  }

  settings.shopify_access_token = newToken;
  settings.shopify_token_expires_at = String(newExpiresAt);

  return { token: newToken, expiresAt: newExpiresAt, refreshed: true };
}

async function shopifyGraphqlFetch(cleanDomain: string, db: any, settings: any, gqlBody: any): Promise<Response> {
  let { token } = await getShopifyAccessToken(db, settings, false);
  const endpoint = `https://${cleanDomain}/admin/api/${SHOPIFY_API_VERSION}/graphql.json`;
  const bodyStr = JSON.stringify(gqlBody);

  let res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': token,
      'User-Agent': 'Mozilla/5.0'
    },
    body: bodyStr
  });

  if (res.status === 401) {
    console.warn("Shopify returned 401 with cached token, refreshing token and retrying once...");
    const refreshed = await getShopifyAccessToken(db, settings, true);
    token = refreshed.token;
    res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': token,
        'User-Agent': 'Mozilla/5.0'
      },
      body: bodyStr
    });
  }

  return res;
}

function calculateShopifyStock(rawStock: number | string | null | undefined, suffix?: string | null, m2PerBox?: number | string | null): number {
  const cleanSuffix = String(suffix || '').trim().toLowerCase();
  const validStock = Math.max(0, Number(rawStock) || 0);
  if (cleanSuffix === 'm2' || cleanSuffix === 'm²') {
    const boxSize = Number(m2PerBox);
    if (boxSize > 0) {
      // Add tiny epsilon (1e-9) to avoid IEEE 754 precision issues like 4.2 / 1.4 = 2.9999999999999996
      return Math.floor((validStock / boxSize) + 1e-9);
    }
  }
  return Math.floor(validStock + 1e-9);
}

async function pushShopifyInChunks(settings: any, payload: any[], db: any, chunkSize: number = 50) {
  let successCount = 0;
  let hasError = false;
  let lastErrorMsg = '';
  const cleanDomain = cleanShopifyDomain(settings.shopify_store_domain || '');
  const cleanLocId = (settings.shopify_location_id || '').replace(/^gid:\/\/shopify\/Location\//, '').trim();

  for (let i = 0; i < payload.length; i += chunkSize) {
    const chunk = payload.slice(i, i + chunkSize);
    const logDetails: any = { chunk, results: [] };

    try {
      // 1. Batch-resolve variant metadata (productId, inventoryItem.id, current inventoryPolicy, and product metafields) in one GraphQL call
      const variantGids = chunk.map(item => {
        const vId = String(item.id).replace(/^gid:\/\/shopify\/ProductVariant\//, '').trim();
        return `gid://shopify/ProductVariant/${vId}`;
      });
      const variantMetaMap = new Map<string, {
        productId?: string;
        inventoryItemId?: string;
        currentPolicy?: string;
        currentForceInStockMf?: string | null;
        currentBackorderMessageMf?: string | null;
      }>();

      try {
        const metaQuery = {
          query: `query getVariantsMeta($ids: [ID!]!) {
            nodes(ids: $ids) {
              ... on ProductVariant {
                id
                inventoryPolicy
                product {
                  id
                  forceInStockMf: metafield(namespace: "custom", key: "force_in_stock") {
                    value
                  }
                  backorderMessageMf: metafield(namespace: "custom", key: "backorder_message") {
                    value
                  }
                }
                inventoryItem { id }
              }
            }
          }`,
          variables: { ids: variantGids }
        };
        const metaRes = await shopifyGraphqlFetch(cleanDomain, db, settings, metaQuery);
        if (metaRes.ok) {
          const metaJson: any = await metaRes.json();
          const nodes = metaJson?.data?.nodes || [];
          for (const node of nodes) {
            if (!node || !node.id) continue;
            const cleanVid = String(node.id).split('/').pop() || '';
            const fullInvId = node.inventoryItem?.id;
            variantMetaMap.set(cleanVid, {
              productId: node.product?.id || undefined,
              inventoryItemId: fullInvId ? String(fullInvId).split('/').pop() : undefined,
              currentPolicy: node.inventoryPolicy || undefined,
              currentForceInStockMf: node.product?.forceInStockMf?.value ?? null,
              currentBackorderMessageMf: node.product?.backorderMessageMf?.value ?? null
            });
          }
        }
      } catch (e: any) {
        console.warn("Failed to batch-resolve Shopify variant metadata:", e);
      }

      const quantitiesToSet: any[] = [];
      const policyUpdatesByProduct = new Map<string, Array<{ id: string; inventoryPolicy: string }>>();
      const productFlagsMap = new Map<string, {
        force_in_stock: boolean;
        backorder: boolean;
        currentForceInStockMf: string | null;
        currentBackorderMessageMf: string | null;
      }>();

      for (const item of chunk) {
        const vId = String(item.id).replace(/^gid:\/\/shopify\/ProductVariant\//, '').trim();
        const meta = variantMetaMap.get(vId);
        const invItemId = item.inventory_item_id || meta?.inventoryItemId;

        if (invItemId) {
          const cleanInvItemId = String(invItemId).replace(/^gid:\/\/shopify\/InventoryItem\//, '').trim();
          quantitiesToSet.push({
            inventoryItemId: `gid://shopify/InventoryItem/${cleanInvItemId}`,
            locationId: `gid://shopify/Location/${cleanLocId}`,
            quantity: Math.max(0, Math.round(Number(item.stock) || 0)),
            changeFromQuantity: null
          });
        } else {
          hasError = true;
          lastErrorMsg = `Missing inventoryItemId for variant ${vId}`;
          logDetails.results.push({ type: 'inventory', variantId: vId, error: lastErrorMsg });
        }

        const isBackorder = !!item.backorder;
        const isForceInStock = !!item.force_in_stock;
        const targetPolicy = (isBackorder || isForceInStock) ? 'CONTINUE' : 'DENY';

        if (meta?.productId) {
          if (meta.currentPolicy !== targetPolicy) {
            if (!policyUpdatesByProduct.has(meta.productId)) {
              policyUpdatesByProduct.set(meta.productId, []);
            }
            policyUpdatesByProduct.get(meta.productId)!.push({
              id: `gid://shopify/ProductVariant/${vId}`,
              inventoryPolicy: targetPolicy
            });
          }

          const existingFlags = productFlagsMap.get(meta.productId);
          if (existingFlags) {
            existingFlags.force_in_stock = existingFlags.force_in_stock || isForceInStock;
            existingFlags.backorder = existingFlags.backorder || isBackorder;
          } else {
            productFlagsMap.set(meta.productId, {
              force_in_stock: isForceInStock,
              backorder: isBackorder,
              currentForceInStockMf: meta.currentForceInStockMf ?? null,
              currentBackorderMessageMf: meta.currentBackorderMessageMf ?? null
            });
          }
        }
      }

      // 2. Push inventory quantities via 2026-10 GraphQL inventorySetQuantities with mandatory @idempotent
      if (quantitiesToSet.length > 0) {
        const invMutation = {
          query: `mutation inventorySetQuantities($input: InventorySetQuantitiesInput!, $idempotencyKey: String!) {
            inventorySetQuantities(input: $input) @idempotent(key: $idempotencyKey) {
              userErrors {
                code
                field
                message
              }
            }
          }`,
          variables: {
            idempotencyKey: crypto.randomUUID(),
            input: {
              name: "available",
              reason: "correction",
              quantities: quantitiesToSet
            }
          }
        };

        const mRes = await shopifyGraphqlFetch(cleanDomain, db, settings, invMutation);
        const mText = await mRes.text();
        if (mRes.ok) {
          const mJson: any = JSON.parse(mText);
          const gqlErrors = mJson?.errors || [];
          const userErrors = mJson?.data?.inventorySetQuantities?.userErrors || [];
          if (gqlErrors.length > 0) {
            hasError = true;
            lastErrorMsg = gqlErrors.map((e: any) => e.message).join(' | ');
            logDetails.results.push({ type: 'inventory', error: lastErrorMsg });
          } else if (userErrors.length > 0) {
            hasError = true;
            lastErrorMsg = userErrors.map((e: any) => `${e.code || ''} ${e.field?.join('.') || ''}: ${e.message}`).join(' | ');
            logDetails.results.push({ type: 'inventory', error: lastErrorMsg });
          } else {
            successCount += quantitiesToSet.length;
            logDetails.results.push({ type: 'inventory', success: true, count: quantitiesToSet.length });
          }
        } else {
          hasError = true;
          lastErrorMsg = `HTTP ${mRes.status} ${mRes.statusText} - ${mText.substring(0, 200)}`;
          logDetails.results.push({ type: 'inventory', error: lastErrorMsg });
        }
      }

      // 3. Push inventoryPolicy updates via GraphQL productVariantsBulkUpdate (grouped by productId)
      for (const [productId, variants] of policyUpdatesByProduct.entries()) {
        try {
          const policyMutation = {
            query: `mutation productVariantsBulkUpdate($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
              productVariantsBulkUpdate(productId: $productId, variants: $variants) {
                userErrors {
                  field
                  message
                }
              }
            }`,
            variables: { productId, variants }
          };
          const pRes = await shopifyGraphqlFetch(cleanDomain, db, settings, policyMutation);
          const pText = await pRes.text();
          if (pRes.ok) {
            const pJson: any = JSON.parse(pText);
            const pErrors = [
              ...(pJson?.errors || []).map((e: any) => e.message),
              ...(pJson?.data?.productVariantsBulkUpdate?.userErrors || []).map((e: any) => `${e.field?.join('.') || ''}: ${e.message}`)
            ];
            if (pErrors.length > 0) {
              console.warn(`Shopify variant policy update errors for ${productId}:`, pErrors);
              logDetails.results.push({ type: 'policy', productId, error: pErrors.join(' | ') });
            } else {
              logDetails.results.push({ type: 'policy', productId, success: true, count: variants.length });
            }
          } else {
            console.warn(`Shopify variant policy HTTP error for ${productId}:`, pText);
            logDetails.results.push({ type: 'policy', productId, error: `HTTP ${pRes.status} - ${pText.substring(0, 150)}` });
          }
        } catch (err: any) {
          console.warn(`Shopify variant policy exception for ${productId}:`, err);
          logDetails.results.push({ type: 'policy', productId, error: err.message });
        }
      }

      // 4. Push Product-level boolean metafields (custom.force_in_stock & custom.backorder_message) via metafieldsSet (max 25 per call)
      const metafieldsToSet: Array<{ ownerId: string; namespace: string; key: string; type: string; value: string }> = [];
      for (const [productId, flags] of productFlagsMap.entries()) {
        const targetForceStr = flags.force_in_stock ? 'true' : 'false';
        const targetBackorderStr = flags.backorder ? 'true' : 'false';

        if (flags.currentForceInStockMf !== targetForceStr) {
          metafieldsToSet.push({
            ownerId: productId,
            namespace: 'custom',
            key: 'force_in_stock',
            type: 'boolean',
            value: targetForceStr
          });
        }
        if (flags.currentBackorderMessageMf !== targetBackorderStr) {
          metafieldsToSet.push({
            ownerId: productId,
            namespace: 'custom',
            key: 'backorder_message',
            type: 'boolean',
            value: targetBackorderStr
          });
        }
      }

      for (let m = 0; m < metafieldsToSet.length; m += 25) {
        const mfBatch = metafieldsToSet.slice(m, m + 25);
        try {
          const mfMutation = {
            query: `mutation metafieldsSet($metafields: [MetafieldsSetInput!]!) {
              metafieldsSet(metafields: $metafields) {
                metafields {
                  id
                  namespace
                  key
                  value
                }
                userErrors {
                  code
                  field
                  message
                }
              }
            }`,
            variables: { metafields: mfBatch }
          };
          const mfRes = await shopifyGraphqlFetch(cleanDomain, db, settings, mfMutation);
          const mfText = await mfRes.text();
          if (mfRes.ok) {
            const mfJson: any = JSON.parse(mfText);
            const mfErrors = [
              ...(mfJson?.errors || []).map((e: any) => e.message),
              ...(mfJson?.data?.metafieldsSet?.userErrors || []).map((e: any) => `${e.code || ''} ${e.field?.join('.') || ''}: ${e.message}`)
            ];
            if (mfErrors.length > 0) {
              hasError = true;
              lastErrorMsg = mfErrors.join(' | ');
              console.warn("Shopify metafieldsSet errors:", mfErrors);
              logDetails.results.push({ type: 'metafields', error: lastErrorMsg });
            } else {
              logDetails.results.push({ type: 'metafields', success: true, count: mfBatch.length });
            }
          } else {
            hasError = true;
            lastErrorMsg = `Metafields HTTP ${mfRes.status} - ${mfText.substring(0, 150)}`;
            console.warn("Shopify metafieldsSet HTTP error:", mfText);
            logDetails.results.push({ type: 'metafields', error: lastErrorMsg });
          }
        } catch (err: any) {
          hasError = true;
          lastErrorMsg = err.message;
          console.warn("Shopify metafieldsSet exception:", err);
          logDetails.results.push({ type: 'metafields', error: err.message });
        }
      }

      if (db) {
        await db.prepare("INSERT INTO sync_logs (site, request_payload, response_payload) VALUES (?1, ?2, ?3)")
          .bind('cht_shopify', JSON.stringify(chunk), JSON.stringify(logDetails))
          .run();
      }
    } catch (e: any) {
      hasError = true;
      lastErrorMsg = e.message;
      console.error(`Shopify sync chunk error:`, e);
      if (db) {
        await db.prepare("INSERT INTO sync_logs (site, request_payload, response_payload) VALUES (?1, ?2, ?3)")
          .bind('cht_shopify', JSON.stringify(chunk), `Error: ${e.message}`)
          .run();
      }
    }
  }

  if (db) {
    await db.prepare("DELETE FROM sync_logs WHERE id NOT IN (SELECT id FROM sync_logs ORDER BY created_at DESC, id DESC LIMIT 100)").run();
  }

  return { ok: successCount > 0 || !hasError, updated: successCount, hasError, error: lastErrorMsg };
}

async function recordApiTestData(db: any, table: string, data: any) {
  if (!db) {
    console.warn(`[api_test_db] Binding not found, skipped recording to ${table}`);
    return;
  }
  try {
    const jsonStr = typeof data === 'string' ? data : JSON.stringify(data);
    const now = Date.now() / 1000;
    await db.prepare(`INSERT INTO "${table}" (received_json, update_time) VALUES (?, ?)`).bind(jsonStr, now).run();
  } catch (err: any) {
    console.error(`[api_test_db] Failed to record test data into ${table}:`, err);
  }
}

async function upsertCustomer(cust: any): Promise<number | null> {
  if (!cust || typeof cust !== 'object') return null;

  const abn = (cust.abn ?? '').trim();
  const company = (cust.company ?? '').trim();
  const firstName = (cust.first_name ?? '').trim();
  const lastName = (cust.last_name ?? '').trim();

  if (!abn && !company && !firstName && !lastName) {
    return null;
  }

  const contact = (cust.contact ?? '').trim();
  const email = (cust.email ?? '').trim();
  const tel1 = (cust.tel1 ?? '').trim();
  const tel2 = (cust.tel2 ?? '').trim();
  const street = (cust.street ?? '').trim();
  const city = (cust.city ?? '').trim();
  const state = (cust.state ?? '').trim();
  const postcode = (cust.postcode ?? cust.postcde ?? '').trim();

  try {
    const existing = await tursoClient.execute({
      sql: `SELECT customer_id, contact, email, tel1, tel2, street, city, state, postcode
            FROM customer
            WHERE COALESCE(abn, '') = ?
              AND COALESCE(company, '') = ?
              AND COALESCE(first_name, '') = ?
              AND COALESCE(last_name, '') = ?
            LIMIT 1`,
      args: [abn, company, firstName, lastName]
    });

    if (existing.rows.length > 0) {
      const row: any = existing.rows[0];
      const customerId = Number(row.customer_id);

      const rowContact = (row.contact ?? '').trim();
      const rowEmail = (row.email ?? '').trim();
      const rowTel1 = (row.tel1 ?? '').trim();
      const rowTel2 = (row.tel2 ?? '').trim();
      const rowStreet = (row.street ?? '').trim();
      const rowCity = (row.city ?? '').trim();
      const rowState = (row.state ?? '').trim();
      const rowPostcode = (row.postcode ?? '').trim();

      if (
        rowContact !== contact ||
        rowEmail !== email ||
        rowTel1 !== tel1 ||
        rowTel2 !== tel2 ||
        rowStreet !== street ||
        rowCity !== city ||
        rowState !== state ||
        rowPostcode !== postcode
      ) {
        await tursoClient.execute({
          sql: `UPDATE customer
                SET contact = ?, email = ?, tel1 = ?, tel2 = ?, street = ?, city = ?, state = ?, postcode = ?
                WHERE customer_id = ?`,
          args: [contact, email, tel1, tel2, street, city, state, postcode, customerId]
        });
      }
      return customerId;
    } else {
      const insertRes = await tursoClient.execute({
        sql: `INSERT INTO customer (abn, company, first_name, last_name, contact, email, tel1, tel2, street, city, state, postcode)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING customer_id`,
        args: [abn, company, firstName, lastName, contact, email, tel1, tel2, street, city, state, postcode]
      });
      return Number(insertRes.rows[0].customer_id);
    }
  } catch (err: any) {
    console.error("Error upserting customer into Turso:", err);
    return null;
  }
}

async function processInvoiceData(data: any): Promise<void> {
  let items = data.updates && Array.isArray(data.updates) ? data.updates : data;
  if (!Array.isArray(items)) {
    items = [items];
  }

  const customerCache = new Map<string, number | null>();

  for (const inv of items) {
    if (!inv || typeof inv !== 'object') continue;

    const invoiceNo = (inv.invoice_no ?? '').trim();
    if (!invoiceNo) continue;

    try {
      // 1. Check if invoice_no already exists in `invoice`
      const existingInv = await tursoClient.execute({
        sql: `SELECT invoice_id FROM invoice WHERE invoice_no = ? LIMIT 1`,
        args: [invoiceNo]
      });
      if (existingInv.rows.length > 0) {
        console.log(`Invoice ${invoiceNo} already exists, skipping.`);
        continue;
      }

      // 2. Process customer
      let customerId: number | null = null;
      const cust = inv.customer;
      if (cust) {
        const custKey = `${(cust.abn ?? '').trim()}|${(cust.company ?? '').trim()}|${(cust.first_name ?? '').trim()}|${(cust.last_name ?? '').trim()}`;
        if (customerCache.has(custKey)) {
          customerId = customerCache.get(custKey)!;
        } else {
          customerId = await upsertCustomer(cust);
          customerCache.set(custKey, customerId);
        }
      }

      // 3. Process sales items
      const saleItemIds: number[] = [];
      const rawItems = Array.isArray(inv.Items) ? inv.Items : [];
      const customerCompany = (cust?.company ?? '').trim();
      const invoiceDate = (inv.invoice_date ?? '').trim();

      for (const item of rawItems) {
        if (!item || typeof item !== 'object') continue;
        const sku = (item.sku ?? '').trim();
        if (!sku) continue;

        const existingSale = await tursoClient.execute({
          sql: `SELECT id FROM sales WHERE invoice_no = ? AND sku = ? LIMIT 1`,
          args: [invoiceNo, sku]
        });

        if (existingSale.rows.length > 0) {
          saleItemIds.push(Number(existingSale.rows[0].id));
        } else {
          const description = (item.description ?? '').trim();
          const qty = typeof item.qty === 'number' ? item.qty : (parseFloat(item.qty) || 0);
          const totalExTax = typeof item.amount === 'number' ? item.amount : (parseFloat(item.amount) || 0);

          const insertSale = await tursoClient.execute({
            sql: `INSERT INTO sales (date, time, sales_person, customer, invoice_no, sku, description, qty, total_ex_tax, cost_ex_tax)
                  VALUES (?, NULL, NULL, ?, ?, ?, ?, ?, ?, NULL) RETURNING id`,
            args: [invoiceDate, customerCompany, invoiceNo, sku, description, qty, totalExTax]
          });
          saleItemIds.push(Number(insertSale.rows[0].id));
        }
      }

      // 4. Insert into `invoice`
      const proformaNo = (inv.proforma_invoice_no ?? inv.pro_forma_invoice_no ?? '').trim();
      await tursoClient.execute({
        sql: `INSERT INTO invoice (invoice_no, invoice_date, proforma_invoice_no, customer_id, sale_item_ids)
              VALUES (?, ?, ?, ?, ?)`,
        args: [invoiceNo, invoiceDate, proformaNo, customerId, JSON.stringify(saleItemIds)]
      });
      console.log(`Invoice ${invoiceNo} successfully inserted into Turso.`);
    } catch (err: any) {
      console.error(`Failed to process invoice ${invoiceNo} to Turso:`, err);
    }
  }
}

async function processProformaData(data: any): Promise<void> {
  let items = data.updates && Array.isArray(data.updates) ? data.updates : data;
  if (!Array.isArray(items)) {
    items = [items];
  }

  const customerCache = new Map<string, number | null>();

  for (const prof of items) {
    if (!prof || typeof prof !== 'object') continue;

    const proformaNo = (prof.proforma_invoice_no ?? prof.pro_forma_invoice_no ?? '').trim();
    if (!proformaNo) continue;

    try {
      // 1. Check if pro_forma_invoice_no already exists
      const existingProf = await tursoClient.execute({
        sql: `SELECT pro_forma_invoice_id FROM pro_forma_invoice WHERE pro_forma_invoice_no = ? LIMIT 1`,
        args: [proformaNo]
      });
      if (existingProf.rows.length > 0) {
        console.log(`Pro forma invoice ${proformaNo} already exists, skipping.`);
        continue;
      }

      // 2. Process customer
      let customerId: number | null = null;
      const cust = prof.customer;
      if (cust) {
        const custKey = `${(cust.abn ?? '').trim()}|${(cust.company ?? '').trim()}|${(cust.first_name ?? '').trim()}|${(cust.last_name ?? '').trim()}`;
        if (customerCache.has(custKey)) {
          customerId = customerCache.get(custKey)!;
        } else {
          customerId = await upsertCustomer(cust);
          customerCache.set(custKey, customerId);
        }
      }

      // 3. Insert into `pro_forma_invoice` (sale_item_ids is NULL for proforma as Items are not saved to sales)
      const invoiceDate = (prof.invoice_date ?? '').trim();
      const quotationNo = (prof.quotation_invoice_no ?? '').trim();

      await tursoClient.execute({
        sql: `INSERT INTO pro_forma_invoice (invoice_date, quotation_invoice_no, customer_id, sale_item_ids, pro_forma_invoice_no)
              VALUES (?, ?, ?, NULL, ?)`,
        args: [invoiceDate, quotationNo, customerId, proformaNo]
      });
      console.log(`Pro forma invoice ${proformaNo} successfully inserted into Turso.`);
    } catch (err: any) {
      console.error(`Failed to process proforma ${proformaNo} to Turso:`, err);
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. Auth Check for protected routes
    const protectedRoutes = ['/admin', '/admin/settings', '/admin/logs', '/api/products', '/api/products/import', '/api/products/all', '/api/settings', '/api/shopify/test-token', '/api/mapping/search', '/api/products/map', '/api/sync-websites', '/api/logs'];
    if (protectedRoutes.includes(url.pathname)) {
      const cookie = getCookie(request, 'admin_session');
      const secret = env.COOKIE_SECRET || 'dev-secret-key-change-me';
      const email = cookie ? await verifyCookie(cookie, secret) : null;

      if (!email) {
        if (url.pathname.startsWith('/api/')) {
          return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
        }
        return Response.redirect(`${url.origin}/login`, 302);
      }
    }

    // 2. Login Page with Google Identity Button
    if (request.method === 'GET' && url.pathname === '/login') {
      const clientId = env.GOOGLE_CLIENT_ID || '';
      const LOGIN_HTML = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
          <meta charset="UTF-8">
          <title>Admin Login</title>
          <style>
              body { display: flex; justify-content: center; align-items: center; height: 100vh; background-color: #f8f9fa; font-family: Arial, sans-serif; }
              .login-box { padding: 40px; background: white; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); text-align: center; }
          </style>
      </head>
      <body>
          <div class="login-box">
              <h2>Inventory Admin</h2>
              <p>Sign in with an authorized Google account.</p>
              <br/>
              <script src="https://accounts.google.com/gsi/client" async defer></script>
              <div id="g_id_onload"
                   data-client_id="${clientId}"
                   data-login_uri="${url.origin}/auth/google"
                   data-auto_prompt="false">
              </div>
              <div class="g_id_signin"
                   data-type="standard"
                   data-size="large"
                   data-theme="outline"
                   data-text="sign_in_with"
                   data-shape="rectangular"
                   data-logo_alignment="center">
              </div>
          </div>
      </body>
      </html>
      `;
      return new Response(LOGIN_HTML, { headers: { 'Content-Type': 'text/html;charset=UTF-8' } });
    }

    // 3. Google Auth Callback Verification
    if (request.method === 'POST' && url.pathname === '/auth/google') {
      try {
        const formData = await request.formData();
        const credential = formData.get('credential');

        // Verify token with Google's public endpoint
        const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
        if (!verifyRes.ok) return new Response('Invalid Google token', { status: 400 });

        const payload: any = await verifyRes.json();
        const email = payload.email;

        // Check if email is in our allowlist
        const allowedEmails = (env.ALLOWED_EMAILS || 'your-email@gmail.com').split(',').map((e: string) => e.trim().toLowerCase());
        if (!allowedEmails.includes(email.toLowerCase())) {
          return new Response(`Access Denied: Email not authorized. (Got: ${email})`, { status: 403 });
        }

        // Create a signed session cookie
        const secret = env.COOKIE_SECRET || 'dev-secret-key-change-me';
        const sessionToken = await signCookie(email, secret);

        return new Response('Redirecting...', {
          status: 303, // 303 Redirects POST back to GET
          headers: {
            'Location': '/admin',
            'Set-Cookie': `admin_session=${sessionToken}; HttpOnly; Secure; Path=/; Max-Age=604800`
          }
        });
      } catch (e: any) {
        return new Response('Auth Error: ' + e.message, { status: 500 });
      }
    }

    if (request.method === 'GET' && url.pathname === '/logout') {
      return new Response('Redirecting...', {
        status: 302,
        headers: {
          'Location': '/login',
          'Set-Cookie': 'admin_session=; HttpOnly; Secure; Path=/; Max-Age=0'
        }
      });
    }

    if (request.method === 'GET' && url.pathname === '/admin') {
      return new Response(ADMIN_HTML, {
        headers: { 'Content-Type': 'text/html;charset=UTF-8' }
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/products') {
      const { results } = await env.tile_db.prepare("SELECT * FROM products").all();
      return new Response(JSON.stringify({ data: results }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (request.method === 'DELETE' && url.pathname === '/api/products') {
      try {
        const body: any = await request.json();
        if (!body.sku) return new Response(JSON.stringify({ error: 'SKU required' }), { status: 400 });

        // 1. Snapshot MAX stock BEFORE delete
        const target = await env.tile_db.prepare("SELECT CAST(cht_product_id AS INTEGER) as cht_id, CAST(gto_product_id AS INTEGER) as gto_id, cht_shopify_product_id, cht_shopify_inventory_item_id FROM products WHERE sku = ?").bind(body.sku).first();
        const preChtMap = new Map();
        const preGtoMap = new Map();
        let preShopify: any = null;
        if (target) {
          if (target.cht_id) {
            const { results } = await env.tile_db.prepare("SELECT CAST(cht_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE CAST(cht_product_id AS INTEGER) = ? GROUP BY CAST(cht_product_id AS INTEGER)").bind(target.cht_id).all();
            results.forEach((r: any) => preChtMap.set(r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock }));
          }
          if (target.gto_id) {
            const { results } = await env.tile_db.prepare("SELECT CAST(gto_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE CAST(gto_product_id AS INTEGER) = ? GROUP BY CAST(gto_product_id AS INTEGER)").bind(target.gto_id).all();
            results.forEach((r: any) => preGtoMap.set(r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock }));
          }
          if (target.cht_shopify_product_id) {
            const r = await env.tile_db.prepare("SELECT cht_shopify_product_id as id, cht_shopify_inventory_item_id as inventory_item_id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE cht_shopify_product_id = ? GROUP BY cht_shopify_product_id").bind(target.cht_shopify_product_id).first();
            if (r) preShopify = { id: r.id, inventory_item_id: r.inventory_item_id, stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock };
          }
        }

        // 2. Perform delete
        await env.tile_db.prepare("DELETE FROM products WHERE sku = ?").bind(body.sku).run();


        // 3. Snapshot MAX stock AFTER delete
        const postChtMap = new Map();
        const postGtoMap = new Map();
        let postShopify: any = null;
        if (target) {
          if (target.cht_id) {
            const { results } = await env.tile_db.prepare("SELECT CAST(cht_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE CAST(cht_product_id AS INTEGER) = ? GROUP BY CAST(cht_product_id AS INTEGER)").bind(target.cht_id).all();
            results.forEach((r: any) => postChtMap.set(r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock }));
          }
          if (target.gto_id) {
            const { results } = await env.tile_db.prepare("SELECT CAST(gto_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE CAST(gto_product_id AS INTEGER) = ? GROUP BY CAST(gto_product_id AS INTEGER)").bind(target.gto_id).all();
            results.forEach((r: any) => postGtoMap.set(r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock }));
          }
          if (target.cht_shopify_product_id) {
            const r = await env.tile_db.prepare("SELECT cht_shopify_product_id as id, cht_shopify_inventory_item_id as inventory_item_id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE cht_shopify_product_id = ? GROUP BY cht_shopify_product_id").bind(target.cht_shopify_product_id).first();
            if (r) postShopify = { id: r.id, inventory_item_id: r.inventory_item_id, stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock };
          }
        }

        // 4. Compare and find what actually changed
        const chtUpdates: any[] = [];
        const allChtIds = new Set([...preChtMap.keys(), ...postChtMap.keys()]);
        for (const id of allChtIds) {
          const oldVal = preChtMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          const newVal = postChtMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          if (oldVal.stock !== newVal.stock || oldVal.backorder !== newVal.backorder || oldVal.force_in_stock !== newVal.force_in_stock) {
            chtUpdates.push({ id, stock: newVal.stock, backorder: !!newVal.backorder, force_in_stock: !!newVal.force_in_stock });
          }
        }

        const gtoUpdates: any[] = [];
        const allGtoIds = new Set([...preGtoMap.keys(), ...postGtoMap.keys()]);
        for (const id of allGtoIds) {
          const oldVal = preGtoMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          const newVal = postGtoMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          if (oldVal.stock !== newVal.stock || oldVal.backorder !== newVal.backorder || oldVal.force_in_stock !== newVal.force_in_stock) {
            gtoUpdates.push({ id, stock: newVal.stock, backorder: !!newVal.backorder, force_in_stock: !!newVal.force_in_stock });
          }
        }

        const shopifyUpdates: any[] = [];
        if (target && target.cht_shopify_product_id) {
          const oldVal = preShopify ?? { stock: 0, backorder: 0, force_in_stock: 0, inventory_item_id: target.cht_shopify_inventory_item_id };
          const newVal = postShopify ?? { stock: 0, backorder: 0, force_in_stock: 0, inventory_item_id: target.cht_shopify_inventory_item_id };
          if (oldVal.stock !== newVal.stock || oldVal.backorder !== newVal.backorder || oldVal.force_in_stock !== newVal.force_in_stock) {
            shopifyUpdates.push({
              id: target.cht_shopify_product_id,
              inventory_item_id: newVal.inventory_item_id || oldVal.inventory_item_id,
              stock: newVal.stock,
              backorder: !!newVal.backorder,
              force_in_stock: !!newVal.force_in_stock
            });
          }
        }

        // 5. Auto-push to websites if there are changes
        if (chtUpdates.length > 0 || gtoUpdates.length > 0 || shopifyUpdates.length > 0) {
          const { results: settingsRows } = await env.tile_db.prepare("SELECT * FROM settings").all();
          const settings: any = {};
          settingsRows.forEach((r: any) => settings[r.key] = r.value);

          if (chtUpdates.length > 0 && env.STOCK_QUEUE) {
            ctx.waitUntil(sendUpdatesToQueue(env.STOCK_QUEUE, 'cht', chtUpdates).catch(e => console.error("Auto CHT Queue Error:", e)));
          }
          if (gtoUpdates.length > 0 && env.STOCK_QUEUE) {
            ctx.waitUntil(sendUpdatesToQueue(env.STOCK_QUEUE, 'gto', gtoUpdates).catch(e => console.error("Auto GTO Queue Error:", e)));
          }
          if (shopifyUpdates.length > 0 && env.STOCK_QUEUE) {
            ctx.waitUntil(sendUpdatesToQueue(env.STOCK_QUEUE, 'cht_shopify', shopifyUpdates).catch(e => console.error("Auto Shopify Queue Error (DELETE):", e)));
          }
        }

        return new Response(JSON.stringify({ status: 'success' }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'DELETE' && url.pathname === '/api/products/all') {
      try {
        await env.tile_db.prepare("DELETE FROM products").run();

        return new Response(JSON.stringify({ status: 'success' }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'POST' && url.pathname === '/api/products/import') {
      try {
        const items: any[] = await request.json();
        if (!Array.isArray(items) || items.length === 0) return new Response(JSON.stringify({ error: 'No data to import' }), { status: 400 });

        // Fetch JSONs to resolve real names based purely on ID
        const { results: settingsRows } = await env.tile_db.prepare("SELECT * FROM settings").all();
        const settings: any = {};
        settingsRows.forEach((r: any) => settings[r.key] = r.value);

        const resolveNames = async (siteKey: string) => {
          const jsonUrl = settings[siteKey];
          if (!jsonUrl) return new Map();
          try {
            const cacheKey = new Request(jsonUrl);
            let response = await caches.default.match(cacheKey);
            if (!response) {
              response = await fetch(jsonUrl, {
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' }
              });
              if (response.ok) {
                const responseToCache = new Response(response.body, response);
                responseToCache.headers.append('Cache-Control', 's-maxage=3600');
                ctx.waitUntil(caches.default.put(cacheKey, responseToCache));
              } else return new Map();
            }
            const products = await response.clone().json();
            return new Map(products.map((p: any) => [Number(p.id), p.name]));
          } catch (e) { return new Map(); }
        };

        const chtMap = await resolveNames('cht_products_json_url');
        const gtoMap = await resolveNames('gto_products_json_url');

        const stmt = env.tile_db.prepare(`
           INSERT INTO products (sku, name, stock, rrp, mpb, pcs, brp, cht_product_id, cht_product_name, gto_product_id, gto_product_name, cht_shopify_product_id, cht_shopify_product_name, backorder, updated_at)
          VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, CASE WHEN ?2 LIKE '%backorder%' THEN 1 ELSE 0 END, CURRENT_TIMESTAMP)
          ON CONFLICT(sku) DO UPDATE SET
            name = excluded.name, stock = excluded.stock, rrp = excluded.rrp, mpb = excluded.mpb, pcs = excluded.pcs, brp = excluded.brp,
            cht_product_id = excluded.cht_product_id, cht_product_name = excluded.cht_product_name,
            gto_product_id = excluded.gto_product_id, gto_product_name = excluded.gto_product_name,
            cht_shopify_product_id = excluded.cht_shopify_product_id, cht_shopify_product_name = excluded.cht_shopify_product_name,
            backorder = CASE 
                WHEN excluded.name IS NOT NULL AND excluded.name IS NOT products.name THEN CASE WHEN excluded.name LIKE '%backorder%' THEN 1 ELSE 0 END
                ELSE products.backorder
            END,
            updated_at = CURRENT_TIMESTAMP
        `);

        const batchStatements = items.map((p: any) => {
          const chtName = p.cht_product_id ? (chtMap.get(p.cht_product_id) || null) : null;
          const gtoName = p.gto_product_id ? (gtoMap.get(p.gto_product_id) || null) : null;
          return stmt.bind(p.sku, p.name || null, p.stock ?? null, p.rrp ?? null, p.mpb ?? null, p.pcs ?? null, p.brp ?? null, p.cht_product_id ?? null, chtName, p.gto_product_id ?? null, gtoName, p.cht_shopify_product_id ?? null, p.cht_shopify_product_name ?? null);
        });

        // Execute in chunks to respect database limits
        for (let i = 0; i < batchStatements.length; i += 100) {
          await env.tile_db.batch(batchStatements.slice(i, i + 100));
        }


        // Update settings timestamp
        await env.tile_db.prepare("INSERT INTO settings (key, value) VALUES ('last_import_time', CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value = CURRENT_TIMESTAMP").run();

        return new Response(JSON.stringify({ status: 'success', imported: items.length }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'GET' && url.pathname === '/admin/settings') {
      return new Response(SETTINGS_HTML, {
        headers: { 'Content-Type': 'text/html;charset=UTF-8' }
      });
    }

    if (request.method === 'GET' && url.pathname === '/admin/logs') {
      return new Response(LOGS_HTML, {
        headers: { 'Content-Type': 'text/html;charset=UTF-8' }
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/logs') {
      try {
        const page = parseInt(url.searchParams.get('page') || '1', 10);
        const limit = parseInt(url.searchParams.get('limit') || '10', 10);
        const offset = (page - 1) * limit;

        const { results: countResults } = await env.tile_db.prepare("SELECT COUNT(*) as total FROM sync_logs").all();
        const total = countResults[0].total;

        const { results } = await env.tile_db.prepare("SELECT * FROM sync_logs ORDER BY created_at DESC, id DESC LIMIT ?1 OFFSET ?2")
          .bind(limit, offset)
          .all();

        return new Response(JSON.stringify({ data: results, total }), {
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'GET' && url.pathname === '/api/settings') {
      try {
        const { results } = await env.tile_db.prepare("SELECT * FROM settings").all();
        const settingsObj: any = {};
        results.forEach((r: any) => settingsObj[r.key] = r.value);
        settingsObj.shopify_has_token = !!(settingsObj.shopify_access_token && String(settingsObj.shopify_access_token).trim());
        delete settingsObj.shopify_access_token;
        return new Response(JSON.stringify({ data: settingsObj }), {
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (e) {
        // If the table doesn't exist yet, return empty object
        return new Response(JSON.stringify({ data: {} }), { headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'POST' && url.pathname === '/api/settings') {
      try {
        const body: any = await request.json();

        // Check if Shopify credentials changed so we can invalidate cached token
        const { results: prevRows } = await env.tile_db.prepare(
          "SELECT key, value FROM settings WHERE key IN ('shopify_store_domain', 'shopify_client_id', 'shopify_client_secret')"
        ).all();
        const prev: any = {};
        prevRows.forEach((r: any) => prev[r.key] = (r.value || '').trim());

        const shopifyCredsChanged =
          (body.shopify_store_domain !== undefined && String(body.shopify_store_domain).trim() !== (prev.shopify_store_domain || '')) ||
          (body.shopify_client_id !== undefined && String(body.shopify_client_id).trim() !== (prev.shopify_client_id || '')) ||
          (body.shopify_client_secret !== undefined && String(body.shopify_client_secret).trim() !== (prev.shopify_client_secret || ''));

        const statements = [];
        const stmt = env.tile_db.prepare("INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
        const protectedKeys = new Set(['shopify_access_token', 'shopify_token_expires_at', 'shopify_has_token']);
        for (const [key, value] of Object.entries(body)) {
          if (protectedKeys.has(key)) continue;
          statements.push(stmt.bind(key, value as string));
        }
        if (shopifyCredsChanged) {
          statements.push(stmt.bind('shopify_access_token', ''));
          statements.push(stmt.bind('shopify_token_expires_at', '0'));
        }
        if (statements.length > 0) {
          await env.tile_db.batch(statements);
        }
        return new Response(JSON.stringify({ status: 'success', token_invalidated: shopifyCredsChanged }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'POST' && url.pathname === '/api/shopify/test-token') {
      try {
        const body: any = await request.json().catch(() => ({}));
        const { results: dbRows } = await env.tile_db.prepare(
          "SELECT key, value FROM settings WHERE key IN ('shopify_store_domain', 'shopify_client_id', 'shopify_client_secret', 'shopify_location_id')"
        ).all();
        const mergedSettings: any = {};
        dbRows.forEach((r: any) => mergedSettings[r.key] = r.value);

        if (body.shopify_store_domain !== undefined) mergedSettings.shopify_store_domain = String(body.shopify_store_domain).trim();
        if (body.shopify_client_id !== undefined) mergedSettings.shopify_client_id = String(body.shopify_client_id).trim();
        if (body.shopify_client_secret !== undefined) mergedSettings.shopify_client_secret = String(body.shopify_client_secret).trim();
        if (body.shopify_location_id !== undefined) mergedSettings.shopify_location_id = String(body.shopify_location_id).trim();

        // Force-acquire a fresh token using client_credentials without persisting until verified
        const tokenInfo = await getShopifyAccessToken(null, mergedSettings, true);

        // Save verified Shopify settings + new token atomically
        const stmt = env.tile_db.prepare("INSERT INTO settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
        const saveStmts = [
          stmt.bind('shopify_store_domain', mergedSettings.shopify_store_domain || ''),
          stmt.bind('shopify_client_id', mergedSettings.shopify_client_id || ''),
          stmt.bind('shopify_client_secret', mergedSettings.shopify_client_secret || ''),
          stmt.bind('shopify_access_token', tokenInfo.token),
          stmt.bind('shopify_token_expires_at', String(tokenInfo.expiresAt))
        ];
        if (mergedSettings.shopify_location_id !== undefined) {
          saveStmts.push(stmt.bind('shopify_location_id', mergedSettings.shopify_location_id || ''));
        }
        await env.tile_db.batch(saveStmts);

        return new Response(JSON.stringify({
          status: 'success',
          token_prefix: tokenInfo.token.slice(0, 10),
          expires_at: tokenInfo.expiresAt
        }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), { status: 502, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'GET' && url.pathname === '/api/mapping/search') {
      const site = url.searchParams.get('site');
      const keyword = url.searchParams.get('keyword')?.toLowerCase();
      if (!site || !keyword) return new Response(JSON.stringify({ data: [] }), { headers: { 'Content-Type': 'application/json' } });

      try {
        if (site === 'cht_shopify') {
          const { results: settingsRows } = await env.tile_db.prepare(
            "SELECT key, value FROM settings WHERE key IN ('shopify_store_domain', 'shopify_client_id', 'shopify_client_secret', 'shopify_access_token', 'shopify_token_expires_at')"
          ).all();
          const settings: any = {};
          settingsRows.forEach((r: any) => settings[r.key] = r.value);

          if (!settings.shopify_store_domain || !settings.shopify_client_id || !settings.shopify_client_secret) {
            return new Response(JSON.stringify({ error: 'Shopify Store Domain, Client ID, or Client Secret not configured in Settings' }), {
              status: 400,
              headers: { 'Content-Type': 'application/json' }
            });
          }

          const cleanDomain = cleanShopifyDomain(settings.shopify_store_domain);
          const cleanKeyword = keyword.replace(/[:"\\]/g, ' ').trim();
          const terms = cleanKeyword.split(/\s+/).filter(Boolean);
          const queryParam = terms.length > 0 ? terms.map((t: string) => `${t}*`).join(' ') : '*';

          const buildGql = (withInventoryItem: boolean) => ({
            query: `query searchProducts($query: String!) {
              products(first: 10, query: $query) {
                nodes {
                  id
                  title
                  variants(first: 50) {
                    nodes {
                      id
                      title
                      ${withInventoryItem ? 'inventoryItem { id }' : ''}
                    }
                  }
                }
              }
            }`,
            variables: { query: queryParam }
          });

          let sRes: Response;
          try {
            sRes = await shopifyGraphqlFetch(cleanDomain, env.tile_db, settings, buildGql(true));
          } catch (tokenErr: any) {
            console.error("Shopify token/request error during search:", tokenErr);
            return new Response(JSON.stringify({ error: tokenErr.message }), {
              status: 502,
              headers: { 'Content-Type': 'application/json' }
            });
          }

          // If querying inventoryItem resulted in 403 / Access Denied (user may only have read_products scope), retry without inventoryItem
          if (!sRes.ok && sRes.status === 403) {
            console.warn("Shopify returned 403 with inventoryItem, retrying without inventoryItem...");
            const fallbackRes = await shopifyGraphqlFetch(cleanDomain, env.tile_db, settings, buildGql(false));
            if (fallbackRes.ok) {
              sRes = fallbackRes;
            }
          }

          if (!sRes.ok) {
            const errText = await sRes.text();
            console.error("Shopify GraphQL search error:", sRes.status, errText);
            return new Response(JSON.stringify({
              error: `Shopify API error: ${sRes.status} ${sRes.statusText}`,
              details: errText
            }), {
              status: 502,
              headers: { 'Content-Type': 'application/json' }
            });
          }

          let sJson: any = await sRes.json();
          if (sJson.errors && sJson.errors.length > 0) {
            const isInvItemError = sJson.errors.some((e: any) => (e.message || '').includes('inventoryItem'));
            if (isInvItemError) {
              const fallbackRes = await shopifyGraphqlFetch(cleanDomain, env.tile_db, settings, buildGql(false));
              if (fallbackRes.ok) {
                const fbJson: any = await fallbackRes.json();
                if (!fbJson.errors || fbJson.errors.length === 0) {
                  sJson = fbJson;
                }
              }
            }
          }

          if (sJson.errors && sJson.errors.length > 0) {
            console.error("Shopify GraphQL search errors:", sJson.errors);
            const msg = sJson.errors.map((e: any) => e.message).join('; ');
            return new Response(JSON.stringify({
              error: `Shopify GraphQL error: ${msg}`,
              details: sJson.errors
            }), {
              status: 502,
              headers: { 'Content-Type': 'application/json' }
            });
          }

          const list: any[] = [];
          const products = sJson?.data?.products?.nodes || [];

          for (const prod of products) {
            const variants = prod.variants?.nodes || [];
            for (const v of variants) {
              const vId = v.id.split('/').pop() || v.id;
              const invItemId = v.inventoryItem?.id ? v.inventoryItem.id.split('/').pop() : null;
              const displayName = (v.title && v.title.toLowerCase() !== 'default title')
                ? `${prod.title} - ${v.title}`
                : prod.title;

              list.push({
                id: vId,
                inventory_item_id: invItemId,
                name: displayName
              });
            }
          }

          return new Response(JSON.stringify({ data: list.slice(0, 20) }), {
            headers: { 'Content-Type': 'application/json' }
          });
        }

        const settingKey = site === 'cht' ? 'cht_products_json_url' : 'gto_products_json_url';
        const setting = await env.tile_db.prepare("SELECT value FROM settings WHERE key = ?").bind(settingKey).first();
        if (!setting || !setting.value) return new Response(JSON.stringify({ error: 'JSON URL not configured in settings' }), { status: 400 });

        const jsonUrl = setting.value as string;
        const cacheKey = new Request(jsonUrl);
        const cache = caches.default;

        let response = await cache.match(cacheKey);
        if (!response) {
          response = await fetch(jsonUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' }
          });
          if (response.ok) {
            const responseToCache = new Response(response.body, response);
            responseToCache.headers.append('Cache-Control', 's-maxage=3600'); // Cache for 1 hour
            ctx.waitUntil(cache.put(cacheKey, responseToCache));
          } else {
            throw new Error('Failed to fetch JSON from remote site');
          }
        }

        const products = await response.clone().json();
        const filtered = products.filter((p: any) => p.name.toLowerCase().includes(keyword)).slice(0, 10);
        return new Response(JSON.stringify({ data: filtered }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'POST' && url.pathname === '/api/products/map') {
      try {
        const body: any = await request.json();

        // 1. Snapshot MAX stock BEFORE map update
        const current = await env.tile_db.prepare("SELECT CAST(cht_product_id AS INTEGER) as cht_id, CAST(gto_product_id AS INTEGER) as gto_id, cht_shopify_product_id, cht_shopify_inventory_item_id FROM products WHERE sku = ?").bind(body.sku).first();
        const chtIds = new Set<number>();
        const gtoIds = new Set<number>();
        const shopifyIds = new Set<string>();
        if (current) {
          if (current.cht_id) chtIds.add(current.cht_id);
          if (current.gto_id) gtoIds.add(current.gto_id);
          if (current.cht_shopify_product_id) shopifyIds.add(String(current.cht_shopify_product_id));
        }
        if (body.cht_product_id) chtIds.add(Number(body.cht_product_id));
        if (body.gto_product_id) gtoIds.add(Number(body.gto_product_id));
        if (body.cht_shopify_product_id) shopifyIds.add(String(body.cht_shopify_product_id));

        const chtIdsArr = Array.from(chtIds);
        const gtoIdsArr = Array.from(gtoIds);
        const shopifyIdsArr = Array.from(shopifyIds);

        let preChtMap = new Map();
        let preGtoMap = new Map();
        let preShopifyMap = new Map();
        if (chtIdsArr.length > 0) {
          const ph = chtIdsArr.map(() => '?').join(',');
          const { results } = await env.tile_db.prepare(`SELECT CAST(cht_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE CAST(cht_product_id AS INTEGER) IN (${ph}) GROUP BY CAST(cht_product_id AS INTEGER)`).bind(...chtIdsArr).all();
          preChtMap = new Map(results.map((r: any) => [r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock }]));
        }
        if (gtoIdsArr.length > 0) {
          const ph = gtoIdsArr.map(() => '?').join(',');
          const { results } = await env.tile_db.prepare(`SELECT CAST(gto_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE CAST(gto_product_id AS INTEGER) IN (${ph}) GROUP BY CAST(gto_product_id AS INTEGER)`).bind(...gtoIdsArr).all();
          preGtoMap = new Map(results.map((r: any) => [r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock }]));
        }
        if (shopifyIdsArr.length > 0) {
          const ph = shopifyIdsArr.map(() => '?').join(',');
          const { results } = await env.tile_db.prepare(`SELECT cht_shopify_product_id as id, cht_shopify_inventory_item_id as inventory_item_id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE cht_shopify_product_id IN (${ph}) GROUP BY cht_shopify_product_id`).bind(...shopifyIdsArr).all();
          preShopifyMap = new Map(results.map((r: any) => [r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock, inventory_item_id: r.inventory_item_id }]));
        }

        // 2. Perform map update
        await env.tile_db.prepare(`
          UPDATE products 
          SET cht_product_id = ?1, cht_product_name = ?2, 
              gto_product_id = ?3, gto_product_name = ?4,
              cht_shopify_product_id = ?5, cht_shopify_product_name = ?6,
              cht_shopify_inventory_item_id = ?7,
              backorder = ?8, force_in_stock = ?9,
              updated_at = CURRENT_TIMESTAMP
          WHERE sku = ?10
        `).bind(
          body.cht_product_id || null, body.cht_product_name || null,
          body.gto_product_id || null, body.gto_product_name || null,
          body.cht_shopify_product_id || null, body.cht_shopify_product_name || null,
          body.cht_shopify_inventory_item_id || null,
          body.backorder ? 1 : 0, body.force_in_stock ? 1 : 0,
          body.sku
        ).run();

        // Dual-write CHT Shopify mapping to Turso products table if parent product exists
        let tursoMappedShopifyUpdate: any = null;
        try {
          const parentRow = await tursoClient.execute({
            sql: `SELECT product_parent_id FROM inventory WHERE sku = ? LIMIT 1`,
            args: [body.sku]
          });
          const parentId = parentRow.rows[0]?.product_parent_id;
          if (parentId) {
            const aggRes = await tursoClient.execute({
              sql: `SELECT MAX(backorder) as has_backorder,
                           COALESCE(MAX(CASE WHEN backorder = 0 THEN available ELSE NULL END), 0) as max_stock
                    FROM inventory
                    WHERE product_parent_id = ?`,
              args: [parentId]
            });
            const curRes = await tursoClient.execute({
              sql: `SELECT cht_and_gto_stock_status, suffix, m2_per_box FROM products WHERE product_id = ?`,
              args: [parentId]
            });
            let statusObj: any = { force_in_stock: false, backorder: false, max_stock: 0, shopify_stock: 0 };
            if (curRes.rows[0]?.cht_and_gto_stock_status) {
              try {
                statusObj = { ...statusObj, ...JSON.parse(curRes.rows[0].cht_and_gto_stock_status as string) };
              } catch (e) { }
            }
            if (aggRes.rows[0]) {
              statusObj.max_stock = Number(aggRes.rows[0].max_stock) || 0;
              statusObj.backorder = aggRes.rows[0].has_backorder === 1;
            }
            statusObj.force_in_stock = !!body.force_in_stock;
            const suffix = curRes.rows[0]?.suffix as string;
            const m2PerBox = curRes.rows[0]?.m2_per_box as number;
            statusObj.shopify_stock = calculateShopifyStock(statusObj.max_stock, suffix, m2PerBox);

            await tursoClient.execute({
              sql: `UPDATE products 
                    SET cht_shopify_id = ?, 
                        cht_shopify_name = ?, 
                        cht_shopify_inventory_item_id = ?,
                        cht_and_gto_stock_status = ? 
                    WHERE product_id = ?`,
              args: [
                body.cht_shopify_product_id || null,
                body.cht_shopify_product_name || null,
                body.cht_shopify_inventory_item_id || null,
                JSON.stringify(statusObj),
                parentId
              ]
            });

            if (body.cht_shopify_product_id) {
              tursoMappedShopifyUpdate = {
                id: String(body.cht_shopify_product_id).trim(),
                inventory_item_id: body.cht_shopify_inventory_item_id || null,
                stock: statusObj.shopify_stock,
                backorder: !!statusObj.backorder,
                force_in_stock: !!statusObj.force_in_stock
              };
            }
          }
        } catch (te: any) {
          console.error("Turso dual-write error (map):", te);
        }

        // 3. Snapshot MAX stock AFTER map update
        let postChtMap = new Map();
        let postGtoMap = new Map();
        let postShopifyMap = new Map();
        if (chtIdsArr.length > 0) {
          const ph = chtIdsArr.map(() => '?').join(',');
          const { results } = await env.tile_db.prepare(`SELECT CAST(cht_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE CAST(cht_product_id AS INTEGER) IN (${ph}) GROUP BY CAST(cht_product_id AS INTEGER)`).bind(...chtIdsArr).all();
          postChtMap = new Map(results.map((r: any) => [r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock }]));
        }
        if (gtoIdsArr.length > 0) {
          const ph = gtoIdsArr.map(() => '?').join(',');
          const { results } = await env.tile_db.prepare(`SELECT CAST(gto_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE CAST(gto_product_id AS INTEGER) IN (${ph}) GROUP BY CAST(gto_product_id AS INTEGER)`).bind(...gtoIdsArr).all();
          postGtoMap = new Map(results.map((r: any) => [r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock }]));
        }
        if (shopifyIdsArr.length > 0) {
          const ph = shopifyIdsArr.map(() => '?').join(',');
          const { results } = await env.tile_db.prepare(`SELECT cht_shopify_product_id as id, cht_shopify_inventory_item_id as inventory_item_id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE cht_shopify_product_id IN (${ph}) GROUP BY cht_shopify_product_id`).bind(...shopifyIdsArr).all();
          postShopifyMap = new Map(results.map((r: any) => [r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock, inventory_item_id: r.inventory_item_id }]));
        }

        // 4. Compare and find what actually changed
        const chtUpdates: any[] = [];
        const allChtIds = new Set([...preChtMap.keys(), ...postChtMap.keys()]);
        for (const id of allChtIds) {
          const oldVal = preChtMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          const newVal = postChtMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          if (oldVal.stock !== newVal.stock || oldVal.backorder !== newVal.backorder || oldVal.force_in_stock !== newVal.force_in_stock) {
            chtUpdates.push({ id, stock: newVal.stock, backorder: !!newVal.backorder, force_in_stock: !!newVal.force_in_stock });
          }
        }

        const gtoUpdates: any[] = [];
        const allGtoIds = new Set([...preGtoMap.keys(), ...postGtoMap.keys()]);
        for (const id of allGtoIds) {
          const oldVal = preGtoMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          const newVal = postGtoMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          if (oldVal.stock !== newVal.stock || oldVal.backorder !== newVal.backorder || oldVal.force_in_stock !== newVal.force_in_stock) {
            gtoUpdates.push({ id, stock: newVal.stock, backorder: !!newVal.backorder, force_in_stock: !!newVal.force_in_stock });
          }
        }

        const shopifyUpdates: any[] = [];
        const allShopifyIds = new Set([...preShopifyMap.keys(), ...postShopifyMap.keys()]);
        for (const id of allShopifyIds) {
          if (tursoMappedShopifyUpdate && String(id).trim() === tursoMappedShopifyUpdate.id) {
            shopifyUpdates.push(tursoMappedShopifyUpdate);
            continue;
          }
          const oldVal = preShopifyMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0, inventory_item_id: null };
          const newVal = postShopifyMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0, inventory_item_id: null };
          if (oldVal.stock !== newVal.stock || oldVal.backorder !== newVal.backorder || oldVal.force_in_stock !== newVal.force_in_stock) {
            shopifyUpdates.push({
              id,
              inventory_item_id: newVal.inventory_item_id || oldVal.inventory_item_id,
              stock: Math.max(0, Math.floor(Number(newVal.stock) || 0)),
              backorder: !!newVal.backorder,
              force_in_stock: !!newVal.force_in_stock
            });
          }
        }

        // 5. Auto-push to websites if there are changes
        if (chtUpdates.length > 0 || gtoUpdates.length > 0 || shopifyUpdates.length > 0) {
          const { results: settingsRows } = await env.tile_db.prepare("SELECT * FROM settings").all();
          const settings: any = {};
          settingsRows.forEach((r: any) => settings[r.key] = r.value);

          if (chtUpdates.length > 0 && env.STOCK_QUEUE) {
            ctx.waitUntil(sendUpdatesToQueue(env.STOCK_QUEUE, 'cht', chtUpdates).catch(e => console.error("Auto CHT Queue Error:", e)));
          }
          if (gtoUpdates.length > 0 && env.STOCK_QUEUE) {
            ctx.waitUntil(sendUpdatesToQueue(env.STOCK_QUEUE, 'gto', gtoUpdates).catch(e => console.error("Auto GTO Queue Error:", e)));
          }
          if (shopifyUpdates.length > 0 && env.STOCK_QUEUE) {
            ctx.waitUntil(sendUpdatesToQueue(env.STOCK_QUEUE, 'cht_shopify', shopifyUpdates).catch(e => console.error("Auto Shopify Queue Error (MAP):", e)));
          }
        }

        return new Response(JSON.stringify({ status: 'success' }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'POST' && url.pathname === '/api/sync-websites') {
      try {
        // Fetch settings for endpoints and api keys
        const { results: settingsRows } = await env.tile_db.prepare("SELECT * FROM settings").all();
        const settings: any = {};
        settingsRows.forEach((r: any) => settings[r.key] = r.value);

        const resultsObj: any = { cht: null, gto: null, cht_shopify: null };

        // Sync CHT
        if (settings.cht_endpoint && settings.cht_api_key) {
          // Use MAX instead of SUM to get the highest batch stock
          const { results: chtData } = await env.tile_db.prepare("SELECT CAST(cht_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE cht_product_id IS NOT NULL GROUP BY CAST(cht_product_id AS INTEGER)").all();
          if (chtData.length > 0) {
            const payload = chtData.map((r: any) => ({ id: r.id, stock: r.stock, backorder: !!r.backorder, force_in_stock: !!r.force_in_stock }));
            const res = await pushInChunks(settings.cht_endpoint, settings.cht_api_key, payload, env.tile_db, 'cht');
            resultsObj.cht = { status: res.hasError ? 207 : 200, ok: res.ok, updated: res.updated, error: res.error };
          } else {
            resultsObj.cht = { ok: false, reason: 'No mapped products for CHT' };
          }
        }

        // Sync GTO
        if (settings.gto_endpoint && settings.gto_api_key) {
          const { results: gtoData } = await env.tile_db.prepare("SELECT CAST(gto_product_id AS INTEGER) as id, MAX(CAST(stock AS REAL)) as stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE gto_product_id IS NOT NULL GROUP BY CAST(gto_product_id AS INTEGER)").all();
          if (gtoData.length > 0) {
            const payload = gtoData.map((r: any) => ({ id: r.id, stock: r.stock, backorder: !!r.backorder, force_in_stock: !!r.force_in_stock }));
            const res = await pushInChunks(settings.gto_endpoint, settings.gto_api_key, payload, env.tile_db, 'gto');
            resultsObj.gto = { status: res.hasError ? 207 : 200, ok: res.ok, updated: res.updated, error: res.error };
          } else {
            resultsObj.gto = { ok: false, reason: 'No mapped products for GTO' };
          }
        }

        // Sync CHT Shopify (Turso first with unit suffix/m2_per_box rules, fallback to D1 during transition)
        if (settings.shopify_store_domain && settings.shopify_client_id && settings.shopify_client_secret && settings.shopify_location_id) {
          let payload: any[] = [];

          // 1. Try querying Turso products (using suffix and m2_per_box rules)
          try {
            const tursoShopifyRes = await tursoClient.execute({
              sql: `SELECT p.product_id, p.cht_shopify_id as id, p.cht_shopify_inventory_item_id as inventory_item_id,
                           p.m2_per_box, p.suffix, p.cht_and_gto_stock_status,
                           COALESCE(MAX(CASE WHEN inv.backorder = 0 THEN inv.available ELSE NULL END), 0) as max_stock,
                           MAX(inv.backorder) as has_backorder
                    FROM products p
                    LEFT JOIN inventory inv ON inv.product_parent_id = p.product_id
                    WHERE p.cht_shopify_id IS NOT NULL AND TRIM(p.cht_shopify_id) != ''
                    GROUP BY p.product_id`
            });

            if (tursoShopifyRes.rows.length > 0) {
              payload = tursoShopifyRes.rows.map((r: any) => {
                const stock = calculateShopifyStock(r.max_stock, r.suffix, r.m2_per_box);
                let forceInStock = false;
                if (r.cht_and_gto_stock_status) {
                  try {
                    const parsed = JSON.parse(r.cht_and_gto_stock_status as string);
                    if (parsed && parsed.force_in_stock) forceInStock = true;
                  } catch (e) { }
                }
                return {
                  id: r.id,
                  inventory_item_id: r.inventory_item_id || null,
                  stock,
                  backorder: r.has_backorder === 1,
                  force_in_stock: forceInStock
                };
              });
            }
          } catch (te: any) {
            console.error("Turso fetch shopify products error (sync-websites):", te);
          }

          // 2. Fallback to D1 products table during transition if Turso has no mapped products
          if (payload.length === 0) {
            const { results: shopifyData } = await env.tile_db.prepare("SELECT cht_shopify_product_id as id, cht_shopify_inventory_item_id as inventory_item_id, MAX(CAST(stock AS REAL)) as stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE cht_shopify_product_id IS NOT NULL GROUP BY cht_shopify_product_id").all();
            if (shopifyData.length > 0) {
              payload = shopifyData.map((r: any) => ({
                id: r.id,
                inventory_item_id: r.inventory_item_id,
                stock: Math.max(0, Math.floor(Number(r.stock) || 0)),
                backorder: !!r.backorder,
                force_in_stock: !!r.force_in_stock
              }));
            }
          }

          if (payload.length > 0) {
            const res = await pushShopifyInChunks(settings, payload, env.tile_db);
            resultsObj.cht_shopify = { status: res.hasError ? 207 : 200, ok: res.ok, updated: res.updated, error: res.error };
          } else {
            resultsObj.cht_shopify = { ok: false, reason: 'No mapped products for CHT Shopify' };
          }
        }

        return new Response(JSON.stringify({ status: 'success', details: resultsObj }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'POST' && url.pathname === '/sync') {
      const providedKey = request.headers.get('X-API-Key');
      const EXPECTED_KEY = "w6`?k(b);KH09nDc3QO5`8<WhTs.@Mb7#~qe9k";

      if (!providedKey || providedKey !== EXPECTED_KEY) {
        return new Response(JSON.stringify({
          response: {
            code: "401",
            message: "Unauthorized"
          }
        }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      try {
        let data: any = await request.json();
        console.log("Received data from your soft:", data);

        // Record incoming test data to api_test_db asynchronously without blocking or altering existing sync logic
        if (env.api_test_db) {
          ctx.waitUntil(recordApiTestData(env.api_test_db, 'inventory', data));
        }

        // Extract array if it is wrapped in an 'updates' object
        let items = data.updates && Array.isArray(data.updates) ? data.updates : data;

        // Ensure items is treated as an array for batch processing
        if (!Array.isArray(items)) {
          items = [items];
        }

        // --- FIND AFFECTED IDs ---
        const skus = items.map((p: any) => p.sku);
        const chtIds = new Set<number>();
        const gtoIds = new Set<number>();
        const shopifyIds = new Set<string>();

        if (skus.length > 0) {
          const chunkSize = 100;
          for (let i = 0; i < skus.length; i += chunkSize) {
            const chunk = skus.slice(i, i + chunkSize);
            const placeholders = chunk.map(() => '?').join(',');
            const affected = await env.tile_db.prepare(`SELECT CAST(cht_product_id AS INTEGER) as cht_id, CAST(gto_product_id AS INTEGER) as gto_id, cht_shopify_product_id as shopify_id FROM products WHERE sku IN (${placeholders})`).bind(...chunk).all();
            affected.results.forEach((r: any) => {
              if (r.cht_id) chtIds.add(r.cht_id);
              if (r.gto_id) gtoIds.add(r.gto_id);
              if (r.shopify_id) shopifyIds.add(String(r.shopify_id));
            });
          }
        }

        const chtIdsArr = Array.from(chtIds);
        const gtoIdsArr = Array.from(gtoIds);
        const shopifyIdsArr = Array.from(shopifyIds);

        const chunkFetch = async (ids: number[], field: string, targetMap: Map<any, any>) => {
          for (let i = 0; i < ids.length; i += 100) {
            const chunk = ids.slice(i, i + 100);
            const ph = chunk.map(() => '?').join(',');
            const { results } = await env.tile_db.prepare(`SELECT CAST(${field} AS INTEGER) as id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE CAST(${field} AS INTEGER) IN (${ph}) GROUP BY CAST(${field} AS INTEGER)`).bind(...chunk).all();
            results.forEach((r: any) => targetMap.set(r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock }));
          }
        };

        const chunkFetchShopify = async (ids: string[], targetMap: Map<any, any>) => {
          for (let i = 0; i < ids.length; i += 100) {
            const chunk = ids.slice(i, i + 100);
            const ph = chunk.map(() => '?').join(',');
            const { results } = await env.tile_db.prepare(`SELECT cht_shopify_product_id as id, MAX(cht_shopify_inventory_item_id) as inventory_item_id, MAX(CAST(stock AS REAL)) as max_stock, MAX(backorder) as backorder, MAX(force_in_stock) as force_in_stock FROM products WHERE cht_shopify_product_id IN (${ph}) GROUP BY cht_shopify_product_id`).bind(...chunk).all();
            results.forEach((r: any) => targetMap.set(r.id, { stock: r.max_stock, backorder: r.backorder, force_in_stock: r.force_in_stock, inventory_item_id: r.inventory_item_id }));
          }
        };

        // 1. Snapshot MAX stock BEFORE update
        let preChtMap = new Map();
        let preGtoMap = new Map();
        let preShopifyMap = new Map();
        if (chtIdsArr.length > 0) await chunkFetch(chtIdsArr, 'cht_product_id', preChtMap);
        if (gtoIdsArr.length > 0) await chunkFetch(gtoIdsArr, 'gto_product_id', preGtoMap);
        if (shopifyIdsArr.length > 0) await chunkFetchShopify(shopifyIdsArr, preShopifyMap);

        // Prepare statement using UPSERT to insert or update existing products
        const stmt = env.tile_db.prepare(`
          INSERT INTO products (sku, name, stock, rrp, mpb, pcs, brp, backorder, updated_at)
          VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, CASE WHEN ?2 LIKE '%backorder%' THEN 1 ELSE 0 END, CURRENT_TIMESTAMP)
          ON CONFLICT(sku) DO UPDATE SET
            name = COALESCE(excluded.name, products.name),
            stock = COALESCE(excluded.stock, products.stock),
            rrp = COALESCE(excluded.rrp, products.rrp),
            mpb = COALESCE(excluded.mpb, products.mpb),
            pcs = COALESCE(excluded.pcs, products.pcs),
            brp = COALESCE(excluded.brp, products.brp),
            backorder = CASE 
                WHEN excluded.name IS NOT NULL AND excluded.name IS NOT products.name THEN CASE WHEN excluded.name LIKE '%backorder%' THEN 1 ELSE 0 END
                ELSE products.backorder
            END,
            updated_at = CURRENT_TIMESTAMP
        `);

        const batchStatements = items.map((p: any) =>
          stmt.bind(
            p.sku,
            p.name ?? p.description ?? null, // Fallback to description if name is not present
            p.stock ?? null,
            p.rrp ?? null,
            p.mpb ?? null,
            p.pcs ?? null,
            p.brp ?? null
          )
        );

        if (batchStatements.length > 0) {
          await env.tile_db.batch(batchStatements);
        }

        // Turso dual-write
        const tursoShopifyUpdates: any[] = [];
        const tursoHandledShopifyIds = new Set<string>();
        try {
          const skusToUpdate: string[] = items.map((p: any) => p.sku);

          const toNum = (val: any) => {
            if (val === undefined || val === null || val === '') return null;
            const n = Number(val);
            return isNaN(n) ? null : n;
          };

          const tursoStatements = items.map((p: any) => {
            const name = (p.description ?? p.name ?? "").trim();
            const isBackorder = name.toLowerCase().includes("backorder") ? 1 : 0;
            const m2PerBox = toNum(p.m2_box ?? p.mpb);
            const pcsPerBox = toNum(p.pcs_box ?? p.pcs);
            const boxPerPallet = toNum(p.box_pallet ?? p.brp);

            return {
              sql: `INSERT INTO inventory (
                      sku, sales_description, available, holding, so_qty, total_qty, rrp,
                      online_name, showtile_name, pallet_qty, box_qty,
                      m2_per_box, pcs_per_box, box_per_pallet, backorder
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(sku) DO UPDATE SET
                      sales_description = excluded.sales_description,
                      available = excluded.available,
                      holding = excluded.holding,
                      so_qty = excluded.so_qty,
                      total_qty = excluded.total_qty,
                      rrp = excluded.rrp,
                      online_name = excluded.online_name,
                      showtile_name = excluded.showtile_name,
                      pallet_qty = excluded.pallet_qty,
                      box_qty = excluded.box_qty,
                      m2_per_box = excluded.m2_per_box,
                      pcs_per_box = excluded.pcs_per_box,
                      box_per_pallet = excluded.box_per_pallet,
                      backorder = excluded.backorder`,
              args: [
                p.sku,
                name || null,
                toNum(p.stock),
                toNum(p.holding),
                toNum(p.so_qty),
                toNum(p.total_qty),
                toNum(p.rrp),
                p.online !== undefined && p.online !== null ? String(p.online).trim() : null,
                p.showtile !== undefined && p.showtile !== null ? String(p.showtile).trim() : null,
                toNum(p.pallet_qty),
                toNum(p.box_qty),
                m2PerBox,
                pcsPerBox,
                boxPerPallet,
                isBackorder
              ]
            };
          });
          for (let i = 0; i < tursoStatements.length; i += 100) {
            await tursoClient.batch(tursoStatements.slice(i, i + 100), "write");
          }

          // Post-process products max_stock and backorder
          const chunkSize = 100;

          for (let i = 0; i < skusToUpdate.length; i += chunkSize) {
            const skuChunk = skusToUpdate.slice(i, i + chunkSize);
            const placeholders = skuChunk.map(() => '?').join(',');

            // Find unique product_parent_ids
            const res = await tursoClient.execute({
              sql: `SELECT DISTINCT product_parent_id FROM inventory WHERE sku IN (${placeholders}) AND product_parent_id IS NOT NULL`,
              args: skuChunk
            });
            const productIds = res.rows.map((r: any) => r.product_parent_id);

            if (productIds.length > 0) {
              const pPlaceholders = productIds.map(() => '?').join(',');

              // Aggregate max_stock and backorder
              const aggRes = await tursoClient.execute({
                sql: `SELECT product_parent_id, 
                                MAX(backorder) as has_backorder, 
                                COALESCE(MAX(CASE WHEN backorder = 0 THEN available ELSE NULL END), 0) as max_stock 
                         FROM inventory 
                         WHERE product_parent_id IN (${pPlaceholders}) 
                         GROUP BY product_parent_id`,
                args: productIds
              });

              // Fetch existing product details including suffix, m2_per_box, and shopify mappings
              const prodRes = await tursoClient.execute({
                sql: `SELECT product_id, suffix, m2_per_box, cht_shopify_id, cht_shopify_inventory_item_id, cht_and_gto_stock_status FROM products WHERE product_id IN (${pPlaceholders})`,
                args: productIds
              });

              const productMap = new Map();
              for (const row of prodRes.rows) {
                let status: any = { force_in_stock: false, backorder: false, max_stock: 0, shopify_stock: 0 };
                if (row.cht_and_gto_stock_status) {
                  try {
                    const parsed = JSON.parse(row.cht_and_gto_stock_status as string);
                    if (parsed && typeof parsed === 'object') {
                      status = { ...status, ...parsed };
                    }
                  } catch (e) { }
                }
                productMap.set(row.product_id, {
                  status,
                  suffix: row.suffix,
                  m2_per_box: row.m2_per_box,
                  cht_shopify_id: row.cht_shopify_id,
                  cht_shopify_inventory_item_id: row.cht_shopify_inventory_item_id
                });
              }

              // Prepare updates for products table
              const updateStatements = [];
              for (const row of aggRes.rows) {
                const pid = row.product_parent_id;
                const prodInfo = productMap.get(pid);
                if (!prodInfo) continue;

                const existingStatus = prodInfo.status;
                const oldShopifyStock = existingStatus.shopify_stock;
                const oldBackorder = existingStatus.backorder;
                const oldForceInStock = existingStatus.force_in_stock;

                const rawStock = Number(row.max_stock) || 0;
                const hasBackorder = row.has_backorder === 1;
                const newShopifyStock = calculateShopifyStock(rawStock, prodInfo.suffix, prodInfo.m2_per_box);

                existingStatus.backorder = hasBackorder;
                existingStatus.max_stock = rawStock;
                existingStatus.shopify_stock = newShopifyStock;

                updateStatements.push({
                  sql: `UPDATE products SET cht_and_gto_stock_status = ? WHERE product_id = ?`,
                  args: [JSON.stringify(existingStatus), pid]
                });

                const shopifyIdStr = prodInfo.cht_shopify_id ? String(prodInfo.cht_shopify_id).trim() : '';
                if (shopifyIdStr) {
                  tursoHandledShopifyIds.add(shopifyIdStr);
                  const policyChanged = (oldBackorder !== existingStatus.backorder) || (oldForceInStock !== existingStatus.force_in_stock);
                  const stockChanged = oldShopifyStock !== newShopifyStock;
                  if (policyChanged || stockChanged) {
                    tursoShopifyUpdates.push({
                      id: shopifyIdStr,
                      inventory_item_id: prodInfo.cht_shopify_inventory_item_id || null,
                      stock: newShopifyStock,
                      backorder: existingStatus.backorder,
                      force_in_stock: !!existingStatus.force_in_stock
                    });
                  }
                }
              }

              if (updateStatements.length > 0) {
                await tursoClient.batch(updateStatements, "write");
              }
            }
          }
        } catch (e: any) {
          console.error("Turso dual-write error (POST sync):", e);
        }

        // 2. Snapshot MAX stock AFTER update
        let postChtMap = new Map();
        let postGtoMap = new Map();
        let postShopifyMap = new Map();
        if (chtIdsArr.length > 0) await chunkFetch(chtIdsArr, 'cht_product_id', postChtMap);
        if (gtoIdsArr.length > 0) await chunkFetch(gtoIdsArr, 'gto_product_id', postGtoMap);
        if (shopifyIdsArr.length > 0) await chunkFetchShopify(shopifyIdsArr, postShopifyMap);

        // 3. Compare and find what actually changed
        const chtUpdates: any[] = [];
        const allChtIds = new Set([...preChtMap.keys(), ...postChtMap.keys()]);
        for (const id of allChtIds) {
          const oldVal = preChtMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          const newVal = postChtMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          if (oldVal.stock !== newVal.stock || oldVal.backorder !== newVal.backorder || oldVal.force_in_stock !== newVal.force_in_stock) {
            chtUpdates.push({ id, stock: newVal.stock, backorder: !!newVal.backorder, force_in_stock: !!newVal.force_in_stock });
          }
        }

        const gtoUpdates: any[] = [];
        const allGtoIds = new Set([...preGtoMap.keys(), ...postGtoMap.keys()]);
        for (const id of allGtoIds) {
          const oldVal = preGtoMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          const newVal = postGtoMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0 };
          if (oldVal.stock !== newVal.stock || oldVal.backorder !== newVal.backorder || oldVal.force_in_stock !== newVal.force_in_stock) {
            gtoUpdates.push({ id, stock: newVal.stock, backorder: !!newVal.backorder, force_in_stock: !!newVal.force_in_stock });
          }
        }

        const shopifyUpdates: any[] = [];
        const allShopifyIds = new Set([...preShopifyMap.keys(), ...postShopifyMap.keys()]);
        for (const id of allShopifyIds) {
          const oldVal = preShopifyMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0, inventory_item_id: null };
          const newVal = postShopifyMap.get(id) ?? { stock: 0, backorder: 0, force_in_stock: 0, inventory_item_id: null };
          if (oldVal.stock !== newVal.stock || oldVal.backorder !== newVal.backorder || oldVal.force_in_stock !== newVal.force_in_stock) {
            shopifyUpdates.push({
              id,
              inventory_item_id: newVal.inventory_item_id || oldVal.inventory_item_id,
              stock: Math.max(0, Math.floor(Number(newVal.stock) || 0)),
              backorder: !!newVal.backorder,
              force_in_stock: !!newVal.force_in_stock
            });
          }
        }

        // 4. Auto-push to websites if there are changes
        const d1FallbackShopifyUpdates = shopifyUpdates.filter(u => !tursoHandledShopifyIds.has(String(u.id).trim()));
        const shopifyUpdateMap = new Map<string, any>();
        for (const u of d1FallbackShopifyUpdates) {
          shopifyUpdateMap.set(String(u.id).trim(), u);
        }
        for (const u of tursoShopifyUpdates) {
          shopifyUpdateMap.set(String(u.id).trim(), u);
        }
        const finalShopifyUpdates = Array.from(shopifyUpdateMap.values());
        let pushResults = { cht_pushed: chtUpdates.length, gto_pushed: gtoUpdates.length, shopify_pushed: finalShopifyUpdates.length };
        if (chtUpdates.length > 0 || gtoUpdates.length > 0 || finalShopifyUpdates.length > 0) {
          const { results: settingsRows } = await env.tile_db.prepare("SELECT * FROM settings").all();
          const settings: any = {};
          settingsRows.forEach((r: any) => settings[r.key] = r.value);

          // Use ctx.waitUntil so the worker responds to C# instantly while sending updates to Queue in the background
          if (chtUpdates.length > 0 && env.STOCK_QUEUE) {
            ctx.waitUntil(sendUpdatesToQueue(env.STOCK_QUEUE, 'cht', chtUpdates).catch(e => console.error("Auto CHT Queue Error:", e)));
          }

          if (gtoUpdates.length > 0 && env.STOCK_QUEUE) {
            ctx.waitUntil(sendUpdatesToQueue(env.STOCK_QUEUE, 'gto', gtoUpdates).catch(e => console.error("Auto GTO Queue Error:", e)));
          }

          if (finalShopifyUpdates.length > 0 && env.STOCK_QUEUE) {
            ctx.waitUntil(sendUpdatesToQueue(env.STOCK_QUEUE, 'cht_shopify', finalShopifyUpdates).catch(e => console.error("Auto Shopify Queue Error:", e)));
          }
        }

        return new Response(JSON.stringify({
          response: {
            code: "200",
            message: "success"
          }
        }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({
          response: {
            code: "400",
            message: e.message
          }
        }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      }
    }

    if (request.method === 'POST' && (url.pathname === '/proforma' || url.pathname === '/invoice')) {
      const providedKey = request.headers.get('X-API-Key');
      const EXPECTED_KEY = "w6`?k(b);KH09nDc3QO5`8<WhTs.@Mb7#~qe9k";

      if (!providedKey || providedKey !== EXPECTED_KEY) {
        return new Response(JSON.stringify({
          response: {
            code: "401",
            message: "Unauthorized"
          }
        }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      try {
        let data: any = await request.json();
        console.log(`Received data from ${url.pathname}:`, data);

        const targetTable = url.pathname === '/proforma' ? 'pro_forma_invoce' : 'Invoice';
        if (env.api_test_db) {
          await recordApiTestData(env.api_test_db, targetTable, data);
        }

        if (url.pathname === '/invoice') {
          ctx.waitUntil(processInvoiceData(data).catch(e => console.error("Turso process invoice error:", e)));
        } else if (url.pathname === '/proforma') {
          ctx.waitUntil(processProformaData(data).catch(e => console.error("Turso process proforma error:", e)));
        }

        return new Response(JSON.stringify({
          response: {
            code: "200",
            message: "success"
          }
        }), { headers: { 'Content-Type': 'application/json' } });
      } catch (e: any) {
        return new Response(JSON.stringify({
          response: {
            code: "400",
            message: e.message
          }
        }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      }
    }

    return new Response('Not Found', { status: 404 });
  },

  async queue(batch: any, env: any) {

    console.log("data received in queue.");
    const chtMap = new Map();
    const gtoMap = new Map();
    const shopifyMap = new Map();

    for (const msg of batch.messages) {
      if (msg.body.site === 'cht') {
        chtMap.set(msg.body.update.id, msg.body.update);
      } else if (msg.body.site === 'gto') {
        gtoMap.set(msg.body.update.id, msg.body.update);
      } else if (msg.body.site === 'cht_shopify') {
        shopifyMap.set(msg.body.update.id, msg.body.update);
      }
    }

    if (chtMap.size === 0 && gtoMap.size === 0 && shopifyMap.size === 0) return;

    let settings: any = {};
    try {
      const { results: settingsRows } = await env.tile_db.prepare("SELECT * FROM settings").all();
      settingsRows.forEach((r: any) => settings[r.key] = r.value);
    } catch (e) {
      console.error("Failed to fetch settings in queue handler:", e);
      return;
    }

    if (chtMap.size > 0 && settings.cht_endpoint && settings.cht_api_key) {
      const chtUpdates = Array.from(chtMap.values());
      const res = await pushInChunks(settings.cht_endpoint, settings.cht_api_key, chtUpdates, env.tile_db, 'cht');
      if (res.hasError) console.error("Queue CHT Push Error:", res.error);
    }
    if (gtoMap.size > 0 && settings.gto_endpoint && settings.gto_api_key) {
      const gtoUpdates = Array.from(gtoMap.values());
      const res = await pushInChunks(settings.gto_endpoint, settings.gto_api_key, gtoUpdates, env.tile_db, 'gto');
      if (res.hasError) console.error("Queue GTO Push Error:", res.error);
    }
    if (shopifyMap.size > 0 && settings.shopify_store_domain && settings.shopify_client_id && settings.shopify_client_secret && settings.shopify_location_id) {
      const shopifyUpdates = Array.from(shopifyMap.values());
      const res = await pushShopifyInChunks(settings, shopifyUpdates, env.tile_db);
      if (res.hasError) console.error("Queue Shopify Push Error:", res.error);
    }
  }
};
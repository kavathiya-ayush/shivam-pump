# AI Coding Assistant Instructions for Shivam Inventory Management System

## Project Overview
This is a PHP-based inventory management system for a business dealing with pumps, parts, and assembled items. The system tracks stock levels, manages client relationships, generates invoices, and produces PDF documents.

## Architecture
- **Frontend**: HTML/CSS/JavaScript with Bootstrap 4, jQuery, DataTables, FontAwesome icons
- **Backend**: PHP 7+ with MySQL database using PDO
- **PDF Generation**: HTML2PDF library for invoice PDFs
- **Authentication**: Session-based with simple login/logout
- **Theming**: Dark/light mode toggle with CSS variables

## Key Components
- **Parts Management** (`stocks.php`, `category.php`): Raw materials/components with stock tracking
- **Item Assembly** (`complete_item.php`): Finished products built from parts
- **Client Management** (`clients.php`): Customer database with pricing margins
- **Sales & Invoicing** (`index.php`, `sales.php`, `view_invoice_list.php`): Order processing and PDF generation
- **Reporting** (`view_stock.php`, `out_of_stock.php`): Inventory status and alerts

## Data Flow
1. Parts are received and stored in `stock_in` table
2. Parts are consumed in `stock_out` table when building items
3. Items are assembled and stored in `complete_items` table
4. Items are sold via `sale_items` table, generating invoices in `parties` table
5. PDFs are auto-generated and stored in `invoice/YYYY/MM/` directories

## Database Schema Highlights
- `total_stock`: Parts inventory with alert limits
- `total_items`: Assembled item inventory
- `clients`: Customer info with serialized margin arrays
- `parties`: Invoice headers with serialized item arrays
- `sale_items`: Invoice line items
- `complete_items`: Assembled item stock entries

## Code Patterns
- **File Structure**: Each page includes `connection.php` and `auth.php` first
- **POST Handling**: Form submissions processed at top of file before HTML output
- **Stock Updates**: Use `update_parts_qty()` for parts, `update_pump_qty()` for items
- **DataTables**: Initialize with `$('#table_id').DataTable({})` for sortable tables
- **PDF Paths**: Store in `invoice/$year/$month/` with sanitized filenames
- **Currency**: Use `$currency` variable (defaults to "Rs.")
- **Serialization**: Store complex data (margins, item arrays) as PHP serialized strings

## Development Workflow
- **Environment**: Run on XAMPP with MySQL database "faster"
- **No Build Process**: Direct PHP execution, no compilation needed
- **Testing**: Manual testing in browser, check PDF generation
- **Debugging**: Use `var_dump()` or `print_r()` for arrays, check MySQL errors
- **File Uploads**: None currently implemented
- **External APIs**: None integrated

## Common Tasks
- **Add New CRUD Page**: Copy structure from `clients.php`, update table names and fields
- **Modify Invoice Layout**: Edit `invoice-pdf.php` template
- **Add Stock Alert**: Check `total_stock.stock < alert_limit` query
- **Client Pricing**: Apply margins from `clients.margin` array to `items.rate`
- **PDF Customization**: Modify HTML2PDF settings in invoice generation code

## Security Notes
- Basic session authentication, no advanced security features
- Direct SQL queries with PDO prepared statements
- File paths use `sanitize_name()` for safe PDF filenames
- No input validation beyond basic required fields

## UI Conventions
- **CSS Classes**: Use `lux-*` prefix for custom styles (lux-card, lux-btn, etc.)
- **Theme Variables**: Define colors in `:root` with `--variable-name` syntax
- **Responsive**: Mobile-first with hamburger menu at <1150px width
- **Icons**: FontAwesome 4.7 with Phosphor icons for theme toggle
- **Alerts**: SweetAlert2 for user notifications

## File Organization
- `css/`: Bootstrap and custom theme files
- `js/`: jQuery and Bootstrap JS
- `pdf/`: HTML2PDF library and TCPDF
- `plugins/`: DataTables and other plugins
- `images/`: Logo and UI assets
- `invoice/`: Generated PDF storage by year/month
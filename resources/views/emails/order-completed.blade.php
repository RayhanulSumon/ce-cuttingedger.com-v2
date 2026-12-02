<x-mail::message>
# Your Deliverables Are Ready

Hello {{ $order->client_name }},

Great news — your **{{ $order->service_name }}** order is now complete and your studio deliverables are ready to preview, download, and use across your workspace.

### Order Summary
- **Order Reference:** `{{ $order->order_number }}`
- **Deliverable Files:** {{ count((array) ($order->completed_files ?? [])) }} file(s)
- **Status:** Completed

<x-mail::button :url="$portalUrl">
Preview & Download Deliverables
</x-mail::button>

Inside your Client Portal you can preview each high-resolution image, download individual files or a bulk ZIP archive, and send any AI fashion model asset directly into Virtual Try-On.

Best regards,<br>
**Cutting Edger Studio Operations**<br>
[cuttingedger.com](https://cuttingedger.com)
</x-mail::message>

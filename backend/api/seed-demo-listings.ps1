# Adds 8 decorative listings (with photos) to the live Spartan Marketplace so the home page looks populated.
# They belong to two extra sellers that are NOT used in the demo, and are approved right away,
# so they never appear in the Listing Review queue.
# Safe to run more than once: existing sellers are reused and existing titles are skipped.
# Run:  powershell -ExecutionPolicy Bypass -File seed-demo-listings.ps1
# Photos: Unsplash (free to use under the Unsplash License).

$Base    = "https://spartan-marketplace-api.onrender.com/api"
$AdminId = "827ad0b6-ae12-4a9a-b0f3-43ac40664e4b"   # admin id from static/demo-identity-customer.js on main
$Admin   = @{ "X-Admin-Id" = $AdminId }

# Windows PowerShell 5.1 returns a JSON array as ONE object; piping it through ForEach-Object
# splits it into its items, so callers always get a real list.
function Get-List($uri, $headers = @{}, $timeout = 100) {
  $response = Invoke-RestMethod -Uri $uri -Headers $headers -TimeoutSec $timeout
  $response | ForEach-Object { $_ }
}

function Photo($id) { "https://images.unsplash.com/photo-$($id)?w=800&q=80&auto=format&fit=crop" }

$Sellers = @(
  @{ key = "jordan"; email = "jordan.reyes@example.edu"; displayName = "Jordan Reyes"; bio = "Junior, moving off campus next semester." }
  @{ key = "taylor"; email = "taylor.brooks@example.edu"; displayName = "Taylor Brooks"; bio = "Senior clearing out my apartment before graduation." }
)

$Listings = @(
  @{ seller = "jordan"; title = "Compact Mini Fridge";      category = "Electronics"; price = 70; photo = "1540961403310-79825242906e"; description = "3.1 cubic feet with a small freezer. Keeps drinks cold, perfect for a dorm." }
  @{ seller = "jordan"; title = "Wireless Headphones";      category = "Electronics"; price = 35; photo = "1505740420928-5e560c06d30e"; description = "Over-ear, about 20 hours of battery. Charging cable included." }
  @{ seller = "jordan"; title = "24-inch Computer Monitor"; category = "Electronics"; price = 80; photo = "1547658718-1cdaa0852790";  description = "1080p with an HDMI cable. No dead pixels." }
  @{ seller = "jordan"; title = "Gray Office Chair";        category = "Furniture";   price = 40; photo = "1688578735352-9a6f2ac3b70a"; description = "Adjustable height, swivels smoothly. Great for long study sessions." }
  @{ seller = "taylor"; title = "White Wall Shelf";         category = "Furniture";   price = 25; photo = "1602722053020-af31042989d5"; description = "Holds plenty of books. Mounting hardware included." }
  @{ seller = "taylor"; title = "Green Two-Seat Sofa";      category = "Furniture";   price = 120; photo = "1555041469-a586c61ea9bc";  description = "Comfy fabric loveseat, no stains. Pickup only." }
  @{ seller = "taylor"; title = "Gray Pullover Hoodie (M)"; category = "Clothing";    price = 15; photo = "1556821840-3a63f95609a7";  description = "Soft and warm, worn a handful of times." }
  @{ seller = "taylor"; title = "Denim Jacket (L)";         category = "Clothing";    price = 30; photo = "1611312449408-fcece27cdbb7"; description = "Classic blue denim, great for fall." }
)

Write-Host "Waking the server (can take a few minutes)..."
$categoryIds = @{}
for ($attempt = 1; $attempt -le 4 -and $categoryIds.Count -eq 0; $attempt++) {
  try {
    foreach ($c in @(Get-List "$Base/categories" @{} 120)) { $categoryIds[$c.name] = $c.id }
  } catch {
    Write-Host "Still waking up (attempt $attempt of 4)..."
  }
}
if ($categoryIds.Count -eq 0) {
  Write-Host "The server did not respond. Open $Base/categories in a browser, wait for it to load, then run this again."
  exit 1
}

# Create (or reuse) the two extra sellers and make sure they are verified.
$existingUsers = @(Get-List "$Base/users" $Admin)
$sellerIds = @{}
foreach ($s in $Sellers) {
  $user = $existingUsers | Where-Object { $_.email -eq $s.email } | Select-Object -First 1
  if (-not $user) {
    $body = @{ email = $s.email; displayName = $s.displayName; bio = $s.bio } | ConvertTo-Json
    $user = Invoke-RestMethod -Method Post -Uri "$Base/users" -ContentType "application/json" -Body $body
    Write-Host "Created seller: $($s.displayName)"
  }
  Invoke-RestMethod -Method Post -Uri "$Base/users/$($user.id)/verify-edu" | Out-Null
  $sellerIds[$s.key] = $user.id
}

foreach ($item in $Listings) {
  $sellerId = $sellerIds[$item.seller]
  $existing = @(Get-List "$Base/users/$sellerId/listings") | Where-Object { $_.title -eq $item.title } | Select-Object -First 1
  if ($existing -and $existing.categoryId) {
    Write-Host "Skipped (already exists): $($item.title)"
    continue
  }
  $body = @{
    sellerId    = $sellerId
    title       = $item.title
    description = $item.description
    price       = $item.price
    categoryId  = $categoryIds[$item.category]
    photoUrls   = @(Photo $item.photo)
  } | ConvertTo-Json
  try {
    if ($existing) {
      # Already exists but has no category (from an earlier run): set the category, then re-approve,
      # because editing a listing sends it back to review.
      $saved = Invoke-RestMethod -Method Put -Uri "$Base/listings/$($existing.id)" -ContentType "application/json" -Body $body
      Invoke-RestMethod -Method Put -Uri "$Base/listings/$($saved.id)/approve" -Headers $Admin | Out-Null
      Write-Host "Category fixed and re-approved: $($item.title)"
    } else {
      $created = Invoke-RestMethod -Method Post -Uri "$Base/listings" -ContentType "application/json" -Body $body
      Invoke-RestMethod -Method Put -Uri "$Base/listings/$($created.id)/approve" -Headers $Admin | Out-Null
      Write-Host "Added and approved: $($item.title)"
    }
  } catch {
    Write-Host "FAILED: $($item.title) - $($_.Exception.Message)"
  }
}
Write-Host "Done."

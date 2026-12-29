# Jamin Ghar (जमीन घर)

Homelayer Infra's land and homes app. It opens in Hindi; the button at the top switches to English. To change a Hindi word, edit `public/js/hindi.js`.

Works in the browser on phone and computer. On a phone, "Add to Home screen" installs it like an app.

## Who can do what

| Login | Can do |
|---|---|
| Master (one mobile number) | Everything: verify, send back, delete, team, areas, download list |
| Area executive | Add and edit property in given areas, buyers, sale status |
| Seller (any other number) | Send own property with location, see its status |
| Public, no login | See verified property only, send enquiry |

Every property needs two verifications, both marked only by the master: **Location verified** (site visited, pin is correct) and **Papers verified** (deed, mutation, lagan and so on). Buyers see it after both are done. If an executive edits it, papers must be verified again; location stays verified unless the pin is moved.

To show property to buyers after only one of them, change `publicNeeds` in `public/js/config.js` to `["loc"]` or `["pap"]`.

## Going live, once

You need a computer with Node.js (nodejs.org) and a Google account.

1. Open console.firebase.google.com and create a project, for example `homelayer-property`.
2. Upgrade it to the Blaze plan. SMS OTP does not work on the free plan. Set a budget alert.
3. Authentication > Sign-in method: switch on Phone. Authentication > Settings > SMS region policy: allow India.
4. Project settings > Your apps > Web: register an app and copy the `firebaseConfig`.
5. In this folder run:

       node setup.js
       cd functions && npm install && cd ..
       npx firebase-tools login
       npx firebase-tools deploy

6. Open the address it prints (`https://PROJECT.web.app`) and log in with the master number. Go to Team and add executives.

To use your own address such as `property.homelayerinfra.com`: Firebase > Hosting > Add custom domain. Also add it in Authentication > Settings > Authorised domains.

For testing without SMS: Authentication > Sign-in method > Phone > Phone numbers for testing.

## Map

The map is OpenStreetMap: no key and no billing. "Open in Google Maps" and "Directions" still open Google Maps, also without a key.

The map pictures come from OpenStreetMap's free public server, which is meant for light use and gives no guarantee. If the app gets heavy traffic, move to a paid OpenStreetMap tile provider by changing one address in `public/js/map.js`. To use Google Maps instead, put a Maps JavaScript API key in `googleMapsKey` in `public/js/config.js`.

## Files

- `public/js/fields.js`: questions asked for land and homes, and the verification checklist
- `public/js/areas.js`: starting list of areas (change later from the Areas screen)
- `public/js/app.js`: screens. `map.js`: Google Maps / OpenStreetMap. `store-live.js`: database
- `firestore.rules.template`: who may read and write what. After changing it, run `node setup.js` again and deploy
- `functions/`: reads locations from short links like maps.app.goo.gl

Databases in Firestore: `land` (plots, parcels, plotting) and `homes` (flats, bungalows). Owner details and papers sit in a private part of each record.

Khata and khesra numbers are hidden on public screens, but they are stored in the main record, so do not treat them as secret.

/* Nickey Dispatch — address and tank directions for each place.
 * Shown under the Customer box. An address a driver types in Settings > Customers
 * replaces the built-in one on that phone.
 * This file is public: never put a user name, password, gate code or a person's
 * phone number in it.
 */
(function (w) {
  'use strict';

  /* match: every pattern must be found in the customer's name. */
  var SITES = [
    {
      match: [/foster/i, /farmerville/i],
      address: '6648 Highway 15 North, Farmerville, LA 71241',
      note: 'Foster Farms sold this plant to Case Farms in 2025.',
      steps: [
        'Check in at the guard gate.',
        'Follow the road alongside and behind the plant. Go all the way around the building.',
        'Come up the far side. The tank is on your right, between the building and live production.'
      ]
    },
    {
      match: [/harrison/i, /bethlehem/i],
      address: '107 E Star Street, Bethlehem, GA 30620',
      note: 'Harrison Poultry, bought by Wayne-Sanderson Farms in 2025.',
      steps: [
        'Coming down Star Street, the plant is on your right.',
        'Pass the shipping docks and take the next driveway on the right.',
        'The tanks are directly behind you, next to the ramp that goes to the second floor.'
      ]
    },
    {
      match: [/raeford/i, /arcadia/i],
      address: '3867 2nd Street, Arcadia, LA 71001',
      steps: [
        'Check in at the guard shack.',
        'Come in between live production and the scale.',
        'Once past them, the tank is on your right, behind the offal tanker (chicken guts).'
      ]
    },
    {
      match: [/hydrox/i],
      address: '825-B Tollgate Road, Elgin, IL 60123',
      steps: [
        'The address leads you right to it.',
        'Pull into the parking lot and U-turn between the buildings and the docks.',
        'Once you face the road, back all the way down the lot and park to your left at the end.',
        'Fill points are behind the bushes at the end of the building.'
      ],
      cautions: ['TWO fill points: one Super D and one alcohol. Hook to SUPER D.']
    },
    {
      match: [/lincoln premium/i],
      address: '1325 E Cloverly Road, Fremont, NE 68025',
      note: 'The bill of lading says carriers use the Yager Road guard entrance.',
      steps: [
        'Check in at the guard shack. Deliveries are 24 hours.',
        'Turn left and drive behind the drop trailers.',
        'Once straightened out, turn right toward the building with three bay doors.',
        'U-turn so your back end faces those doors.',
        'Back straight in between the main building and the three-door building. Do not turn. Go straight all the way back to our tank.'
      ],
      cautions: ['High-level cutoff: 7,500 gallons.']
    },
    {
      match: [/maxson|maxon/i],
      address: '2685 Plant Road, Memphis, TN 38109',
      note: 'Google shows the plant offices at 2671 Plant Road.',
      steps: [
        'Pull to the gate. The guard shack opens it.',
        'Go straight back to the curve and follow the S curve around.',
        'Take the first left and follow that road to the end.',
        'Turn right. It brings you right alongside our tank.',
        'Log in at the control panel.'
      ],
      cautions: [
        'On arrival: reset to zero and print TWO weight tickets.',
        'After pump-off: print TWO receipts, one for you and one for Evonik.'
      ]
    },
    {
      match: [/moore ?jack|mar[- ]?jac/i, /jasper/i],
      address: '3301 3rd Avenue South, Jasper, AL 35501',
      note: 'Mar-Jac Poultry.',
      steps: [
        'Wave at the guard shack and keep going.',
        'Go around the curve. At the end of the plant, by the fuel pumps, turn left.',
        'Go straight back to the end of the cement and turn left again.',
        'The tanks are up ahead by the building. Go up the hill, U-turn and back straight beside the building.',
        'Stop when the steps are right outside your passenger window. That lines you up.'
      ]
    },
    {
      match: [/mount holly/i],
      address: '300 Rancocas Road, Mount Holly, NJ 08060',
      note: 'Usually gets a load only twice a year.',
      steps: [
        'Pull in and stop almost right away.',
        'Check in at the double-wide office on your right. They will direct you.',
        'Basically, follow the outer edge of the plant around the back, bearing left.',
        'On the far side, our tank is on your left.'
      ]
    },
    {
      match: [/lumber bridge/i],
      address: '17269 NC Highway 71, Lumber Bridge, NC 28357',
      steps: [
        'Enter the plant, go past the first guard shack and take the first right.',
        'Follow that around and go in between two scales.',
        'Keep straight between them, past the diesel island, to more scales a little ways up.',
        'Pull onto the first scales on the right.',
        'Stop at the window at the second building. Say you are there for a PAA delivery, and let safety know so they come down.',
        'Pull off the scale and look right away to your left. Our tank is back in the small alley.',
        'Flip around, back in, and wait for them to unlock the tank.'
      ],
      cautions: [
        'Hazmat suit and all your safety gear.',
        'Wheel chocks.',
        'Set the plant\'s chains. They hook to your trailer to keep people from coming through.',
        'Have a respirator with you (you do not have to wear it).',
        'Velcro straps on every cam lock hose connection.'
      ]
    },
    {
      match: [/peco/i, /bay springs/i],
      address: '95 Commerce Drive, Bay Springs, MS 39422',
      steps: [
        'Enter at the guard shack. They open the gate right in front of the scales.',
        'Drive beside the buildings to the rear.',
        'Our tank is right behind the dump trailers, where they stage up.',
        'You usually have to get a yard dog to move a trailer so you can back in.'
      ]
    },
    {
      match: [/peco/i, /pocahontas/i],
      address: '4114 Highway 67 South, Pocahontas, AR 72455',
      steps: [
        'The guard shack is at the scale. You must weigh in.',
        'After weighing, go in to the first stop sign and turn right.',
        'Follow it all the way to the end. Our tank is on the right.',
        'Flip around, back in and unload.'
      ]
    },
    {
      match: [/pecola|pocola/i],
      noTank: true,
      address: '900 Highway 112 North, Pocola, OK 74902',
      note: 'Evonik warehouse.',
      steps: [
        'Pull in and check in at the first building. Bring your bills with you.',
        'After you check in, they open the gate for you.',
        'Go to the back building. We unload on the far side of it.',
        'At the back building, go left, around that side, and come around the back.',
        'Turn right and pull through the sunken dock where we unload.'
      ]
    },
    {
      match: [/siler city/i],
      address: '1100 East 3rd Street, Siler City, NC 27344',
      steps: [
        'Come in off 3rd Street. The plant is on your right.',
        'Follow the length of the plant and turn in at the last driveway (the second driveway for the plant). Check in with the guard there.',
        'Follow the outer edge of the property around. Come up the side, go around to the right and stay toward the back property line.',
        'Keep right and go behind the building, past the break area with picnic tables.',
        'Pass the bay door of the maintenance building. Our tanks are right past it, in a little alley.',
        'Keep straight as if you were coming out the other side, get straightened up, then back into the alley.',
        'They unlock the tank and tell you what to hook up.'
      ],
      cautions: [
        'Very difficult back. It takes every inch of space.',
        'Hazmat suit and all your safety gear.',
        'Wheel chocks.',
        'Have a respirator with you (you do not have to wear it).',
        'Velcro straps on every cam lock hose connection.'
      ]
    },
    {
      match: [/p[eu]rdue/i, /dillon/i],
      address: '2047 Highway 9 West, Dillon, SC 29536',
      steps: [
        'Enter the plant and check in with the guard.',
        'Past the guard, watch for a break in the drop trailers, like a little driveway. Take the first driveway on your right.',
        'Look straight ahead, maybe a little to the left. Our tanks are there.',
        'Flip around and back to them. That is where you unload.',
        'Someone will come out and meet you there for the unload.'
      ],
      cautions: ['They like to have a picture of the panel before you unload.']
    },
    {
      match: [/p[eu]rdue/i, /lewiston/i],
      address: '3539 Governors Road, Lewiston Woodville, NC 27849',
      steps: [
        'Check in at the guard shack.',
        'Stay straight from the guard shack, running alongside some drop trailers.',
        'Take the first right you can.',
        'Before the next right you could make, look to your left. That is where our tanks are.',
        'Get spun around and come alongside our tanks as if heading back out.',
        'Turn around, then back up to our tanks.'
      ],
      cautions: ['STAY OVER TO THE SIDE. The docks behind you are live: they get product while you unload.']
    },
    {
      match: [/pilgrim/i, /de ?queen/i],
      address: '401 S 3rd Street, De Queen, AR 71832',
      note: 'Do not go in at the street address. Use Red Bridge Road to the warehouse. Difficulty: about 7 out of 10.',
      steps: [
        'Park at the warehouse before the railroad tracks.',
        'Get out, walk across the tracks and check in at the guard shack. They have to move trailers, so it takes a while.',
        'They call you on CB channel 5. If it is raining, you can call the guard shack on channel 5: say you are the PAA driver with the green trailer. They will still call you when it is time.',
        'When called, drive past the guard shack and turn right beside it, between the shack and the tracks.',
        'Right past the shack, make an immediate left toward the big hill with the scale.',
        'Stay to the left of the scale (do not drive over it if you can help it) and go up the hill.',
        'At the top, our filling tanks are all the way to the far right under the big live production shed, against the far wall.',
        'Aim the front of your truck at the tank, cut hard into a U-turn, then back in.'
      ],
      cautions: ['Get truck and trailer straight, across the faint yellow line. Trailers keep coming in the whole time you unload.']
    },
    {
      match: [/pilgrim/i, /nacogdoches/i],
      address: '928 Martin Luther King Jr Blvd, Nacogdoches, TX 75961',
      note: 'GPS may try to send you in on a different road. Use the live haul gate.',
      steps: [
        'Come in through the live haul gate. You do not have to check in.',
        'Stay straight through by the guard shack and keep going straight.',
        'Where you are forced to turn left to follow the curve, our tank is straight ahead of you.',
        'Make a U-turn, go back out, then back straight up to our tank.'
      ]
    },
    {
      match: [/pilgrim/i, /lufkin/i],
      address: '1710 W Frank Avenue, Lufkin, TX 75904',
      note: 'Deliveries may not be accepted until after 7 p.m. (not confirmed).',
      steps: [
        'Park out on Frank Avenue and check in with the guard shack. They will let you know when they are ready.',
        'Once you get in, nose in and pull forward.',
        'The unload point is right past the crosswalk by the lunchroom, at a little small building on your right or behind the gate. Look closely.',
        'Unload there.',
        'When you are done, have someone escort you out. You back out onto Frank Avenue.'
      ],
      cautions: [
        'You will NOT see our tank here. It is only an unload point; the tank is way down an alley you do not go to.',
        'Do not back out without an escort: they have to stop traffic on Frank Avenue.'
      ]
    },
    {
      match: [/polychemie/i],
      noTank: true,
      address: 'Road D, Port Bienville Industrial Park, Pearlington, MS 39572',
      note: 'This is a dry van dock, not a tank. Okay to park overnight.',
      heading: '🚪 FINDING THE DOCK',
      steps: [
        'Pull into the gravel lot. Stay to the right, outside the fence, make a U-turn and park in the gravel.',
        'Check in at the guard shack: the double-wide trailer alongside the fence, in front of you.',
        'Once they let you in the gate, go to the first set of docks, immediately on your right. There are about 4 or 6 docks, so they are hard to miss.',
        'Pull forward, make a U-turn, open your doors, back straight up to a dock and unload.'
      ],
      reviews: ['After you cross the tracks, turn right to truck parking. Walk to the guard shack with your pickup number and license. There is a safety video.']
    },
    {
      match: [/tyson/i, /dardanelle/i],
      address: '1291 N Highway 7, Dardanelle, AR 72834',
      steps: [
        'Check in at the guard shack. Tell them you need someone from evisceration. They call, and someone meets you there to open the gate.',
        'After the guard shack, continue straight all the way down the property line to the back of the plant.',
        'Turn right, go behind the first building beside the drop trailers, and on to the fence.',
        'Once the front of your truck is around that fence, look to your right down the little alley. Our tank is down there.',
        'Make a U-turn and back down the little alley to the gates.',
        'Hook up, pump out and take off.'
      ],
      reviews: ['There is a second entrance off Quay Street, across from McDonald\'s. Some drivers were sent from there back to the main entrance.']
    },
    {
      match: [/v\.?i\.?-?j\.?o\.?n/i],
      address: '1 Swan Drive, Smyrna, TN 37167',
      note: 'Two 5,000 gallon tanks, A and B.',
      steps: [
        'Come in through the second gate on the right. The guard shack has to open the gate.',
        'Follow the outline of the driveway all the way down the long side.',
        'When you get to the back, turn right and follow it around.',
        'Go past the maintenance shop to the first big bay, right next to the steam room.',
        'Back into that bay. Our tanks are just outside the bay, to the right.',
        'Check in and get your samples at the operator\'s room: a small white office building right behind the steam room.'
      ]
    },
    {
      match: [/washburn/i],
      address: '1002 North Richey, Pasadena, TX 77506',
      note: 'Load sheets print 1002 North Parkway. The bills of lading and Google say North Richey.',
      steps: [
        'Come in off Richey Street. The gate is open, or use the little speaker box to talk to someone.',
        'When they open the gate, tell them you are their PAA driver.',
        'Follow the driveway straight, until you cannot go straight any more.',
        'Where you have to turn, take a left. Our tank is right up ahead on the right.',
        'The operator meets you there and tells you which tank to pump into.'
      ],
      cautions: [
        'TWO tanks: 1010 and 1011. Know which one is the empty tank before you pump.',
        'Full PPE. You must have a hard hat.'
      ]
    },
    {
      match: [/piedmont/i, /developments/i],
      address: '513 Old Griffin Road, Piedmont, SC 29673',
      note: 'The actual entrance is off Harris Road, not at the street address.',
      steps: [
        'Check in at the guard gate. The unload point is straight ahead.',
        'Just inside the gate, on your left, back down into the sunken ramp.',
        'The ramp puts you at the right angle to unload.'
      ],
      cautions: ['The Super D unload valve is the only one with no hose on it, usually the last one on the rack.'],
      reviews: [
        'From Antioch Church Road, turn onto S Harris Road by the Spinx. The entrance is right across the train tracks.',
        'The yard is very tight and runs one way. A yard jockey has been there most days until 3 or 4 if you have trouble backing.'
      ]
    },
    {
      match: [/p[eu]rdue/i, /perry/i],
      address: '250 Highway 247 Spur, Perry, GA 31069',
      note: 'Google lists the plant at 240 Highway 247 Spur.',
      cautions: ['GPS takes you to the MAIN gate. Do not come in there. Come in through the live haul gate.'],
      reviews: ['Dock-freight drivers say GPS may send you to a dead end with a scale.']
    },
    {
      match: [/p[eu]rdue/i, /cromwell/i],
      address: '489 Cromwell Road, Cromwell, KY 42333'
    },
    {
      match: [/cytec/i],
      address: '7910 Mount Joy Road, Mt Pleasant, TN 38474',
      note: 'The plant is now called Syensqo. Address is from Google; it is not on your pay sheets.',
      reviews: [
        'Park at the staging area and check in at the office. There is a short video.',
        'Gates are closed overnight. Receiving opened at 7:15 AM and the plant closes at 3:30 PM (an old review and Google).'
      ]
    },
    {
      match: [/wolf ?river/i],
      address: '335 Stiles Drive, Memphis, TN 38127',
      note: 'Evonik (PeroxyChem).'
    },
    {
      match: [/\bwsc\b/i],
      address: '1222 Commerce Parkway, Horn Lake, MS 38637',
      note: 'Google also lists a WSC warehouse at 710 Venture Drive, Southaven. Check your load sheet.'
    },
    {
      match: [/clarksville/i],
      address: '15 Quarry Road, Clarksville, TN 37042'
    },
    {
      match: [/mitsubishi/i],
      address: '2665 Fite Road, Memphis, TN 38127',
      reviews: ['Checking in at the gate can take a while.']
    }
  ];

  /* The list also has this plant under Purdue; show the same card there. */
  var peco = SITES.filter(function (site) { return site.match[1] && site.match[1].test('Pocahontas'); })[0];
  SITES.push({
    match: [/p[eu]rdue/i, /pocahontas/i],
    address: peco.address,
    note: 'Likely the same plant as Peco Foods in Pocahontas.',
    steps: peco.steps
  });

  w.ND_SITES = SITES;

  w.ndSiteFor = function (name) {
    var n = String(name || '');
    if (!n) return null;
    for (var i = 0; i < SITES.length; i++) {
      if (SITES[i].match.every(function (re) { return re.test(n); })) return SITES[i];
    }
    return null;
  };

  w.ndMapLink = function (address, userAgent) {
    var q = encodeURIComponent(address);
    /* geo: lets an Android phone ask which GPS app to open. */
    if (/android/i.test(userAgent || '')) return 'geo:0,0?q=' + q;
    return 'https://www.google.com/maps/search/?api=1&query=' + q;
  };

  function node(tag, className, text) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (text) e.textContent = text;
    return e;
  }

  function copyText(text, button) {
    function done() {
      button.textContent = '✓ Copied';
      setTimeout(function () { button.textContent = '📋 Copy address'; }, 2000);
    }
    function fail() { w.prompt('Press and hold to copy the address:', text); }
    if (w.navigator && w.navigator.clipboard && w.navigator.clipboard.writeText) {
      w.navigator.clipboard.writeText(text).then(done, fail);
    } else {
      fail();
    }
  }

  /* The card stays closed until its button is tapped, and closes again when the
   * customer changes. */
  var shownName = '';
  var open = false;

  function drawToggle(toggle) {
    toggle.textContent = '📍 CUSTOMER DIRECTIONS & SPECIFICS ' + (open ? '▴' : '▾');
    toggle.setAttribute('aria-expanded', String(open));
    document.getElementById('siteCard').style.display = open ? 'block' : 'none';
  }

  w.ndToggleSite = function () {
    var toggle = document.getElementById('siteToggle');
    if (!toggle) return;
    open = !open;
    drawToggle(toggle);
  };

  /* Draws the card for whatever the Customer box holds now. */
  w.ndShowSite = function () {
    var box = document.getElementById('siteCard');
    var pick = document.getElementById('customerSelect');
    if (!box || !pick) return;
    box.textContent = '';
    var toggle = document.getElementById('siteToggle');
    var name = pick.value;
    if (name !== shownName) { shownName = name; open = false; }
    var site = w.ndSiteFor(name);
    var saved = '';
    var limit = 0;
    var list = typeof w.ndLoadCustomers === 'function' ? w.ndLoadCustomers() : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].name === name) { saved = String(list[i].address || '').trim(); limit = Number(list[i].limit) || 0; break; }
    }
    var address = saved || (site && site.address) || '';
    if (!name || (!address && !site)) {
      box.style.display = 'none';
      if (toggle) toggle.style.display = 'none';
      return;
    }

    if (address) {
      box.appendChild(node('div', 'site-label', '📍 GPS ADDRESS'));
      box.appendChild(node('div', 'site-address', address));
      var row = node('div', 'site-buttons');
      var go = node('a', 'site-go', '🧭 Open in GPS');
      go.href = w.ndMapLink(address, w.navigator && w.navigator.userAgent);
      go.target = '_blank';
      go.rel = 'noopener';
      var copy = node('button', 'site-copy', '📋 Copy address');
      copy.type = 'button';
      copy.addEventListener('click', function () { copyText(address, copy); });
      row.appendChild(go);
      row.appendChild(copy);
      box.appendChild(row);
    }
    if (site && site.note) box.appendChild(node('div', 'site-note', site.note));
    // The number the driver's own app holds, so a changed limit shows here too.
    if (limit > 0 && limit < 100000) box.appendChild(node('div', 'site-note', '🛢️ Tank high limit saved in this app: ' + limit.toLocaleString('en-US') + ' gallons. New tank? Change it in Settings, Customers.'));
    else if (!(site && site.noTank)) box.appendChild(node('div', 'site-note', '🛢️ No tank high limit saved for this place. Check the tank before you fill.'));
    if (site && site.steps) {
      box.appendChild(node('div', 'site-label site-label-gap', site.heading || '🛢️ FINDING THE TANK'));
      var ol = node('ol', 'site-steps');
      site.steps.forEach(function (s) { ol.appendChild(node('li', '', s)); });
      box.appendChild(ol);
    }
    if (site && site.cautions) {
      var warn = node('div', 'site-caution');
      warn.appendChild(node('div', 'site-caution-title', '⚠️ CAUTION'));
      var ul = node('ul', '');
      site.cautions.forEach(function (c) { ul.appendChild(node('li', '', c)); });
      warn.appendChild(ul);
      box.appendChild(warn);
    }
    if (site && site.reviews) {
      box.appendChild(node('div', 'site-label site-label-gap', '🚛 OTHER DRIVERS SAY (not checked)'));
      var said = node('ul', 'site-steps');
      site.reviews.forEach(function (r) { said.appendChild(node('li', '', r)); });
      box.appendChild(said);
    }
    if (!toggle) { box.style.display = 'block'; return; }
    toggle.style.display = 'block';
    drawToggle(toggle);
  };
})(window);

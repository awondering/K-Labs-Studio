/* Q42 Knowledge Base (Workshop tool).
 * Three views inside the Workshop card #workshopToolKnowledge: the category home, search results (and a category's
 * articles), and the article reader. Content is structured data (ARTICLES below, verified only): no network, storage,
 * account or build access, and it is cached offline with the rest of the app shell. Everything is rendered with
 * textContent, never HTML, so article text cannot inject markup.
 * Articles carry a review status. ARTICLES holds VERIFIED articles only, because every file in this repository is served
 * publicly. Drafts are kept in a private store (scripts/knowledge-drafts.cjs) and appear only in Studio running on a
 * local address, from the git-ignored js/knowledge-drafts.local.js, labelled Draft · Unverified on the row and article.
 * Q42b: scripts/build-knowledge-pages.cjs turns the VERIFIED articles here into static public pages under /knowledge/
 * (status 'verified' only; drafts are never published). updated (YYYY-MM-DD) feeds the sitemap and page metadata.
 * A category's intro is the opening line (and search description) of its public page. js/knowledge-public.js reuses
 * search() and marked() for the public search, limited to verified articles. Search also matches an article's aliases
 * (other ways of asking the same question); an alias is never a page of its own. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object' && module.exports)module.exports=api;
  else root.KLabsKnowledgeBase=api;
})(typeof self!=='undefined'?self:this,function(){
  'use strict';

  const CATEGORIES=Object.freeze([
    {id:'faqs',title:'FAQs',meta:'Quick answers for customers and the bench.',
      intro:'Short answers to the questions rod builders and their customers ask most often.'},
    {id:'techniques',title:'Techniques',meta:'Methods for building and finishing a rod.',
      intro:'Step-by-step methods for building and finishing a custom fishing rod, from layout to the final coat.'},
    {id:'troubleshooting',title:'Troubleshooting',meta:'Find the cause before you fix it.',
      intro:'How to find the cause of common rod-building faults before you start fixing them.'},
    {id:'components',title:'Component Selection',meta:'Choosing guides, seats, grips and blanks.',
      intro:'How to choose rod guides, reel seats, grips and blanks for the way a rod will be fished.'},
    {id:'repairs',title:'Repairs',meta:'Assess, dismantle and rebuild safely.',
      intro:'Fishing rod repairs: assessing damage, taking parts off safely and rebuilding without harming the blank.'},
    {id:'product-updates',title:'Product & Technology Updates',meta:'New components and what they mean at the bench.',
      intro:'Practical comparisons, dimensions and fitting advice for new rod-building components and technologies.'}
  ]);

  // VERIFIED articles only. This file ships with the website, so it never holds a draft: unverified articles live in
  // the private draft store and reach Studio only on this computer, through the git-ignored local review file (below).
  // An article is added here only after technical review, with status 'verified'.
  const ARTICLES=Object.freeze([
    {
      "id": "fuji-mc-guides",
      "source": "Fuji MC announcement and medium- and heavy-duty SiC specifications, Fuji Tackle MC40 preview, Anglers Resource and Mud Hole model listings. See Sources and further reading.",
      "category": "product-updates",
      "status": "verified",
      "updated": "2026-12-27",
      "published": "2026-12-26",
      "title": "Fuji MC Guides Explained: MC vs KW, HB, Sizes and the New MC40",
      "seoTitle": "Fuji MC Guides: MC vs KW, HB & MC40 | K-Labs Studio",
      "summary": "Compare Fuji MC, KW and HB frames, check the dimensions for sizes 8 to 30 and see what Fuji has shown so far about the medium-duty MC40.",
      "metaDescription": "Compare Fuji MC, KW and HB guides, check MC guide dimensions and ring options, and discover what the new MC40 means for custom rod builders.",
      "aliases": [
        "Fuji MC40",
        "MC vs KW",
        "MC vs HB",
        "MC guide size chart",
        "MCSG dimensions",
        "Fuji MC medium duty vs heavy duty"
      ],
      "tags": [
        "Fuji",
        "MC guides",
        "SiC",
        "MC40",
        "guide spacing",
        "rod building"
      ],
      "related": [
        "how-do-i-choose-guide-ring-material",
        "how-do-i-determine-guide-spacing-on-a-spinning-rod",
        "what-is-static-guide-testing",
        "what-is-the-kr-concept-guide-system"
      ],
      "sections": [
        {
          "heading": "How the MC frame differs",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s MC guides are a double-foot guide family revealed in 2026, in two versions with direct counterparts in Fuji’s existing range: medium-duty MC as an alternative to KW, and heavy-duty MC as an alternative to HB. Fuji’s sheets give MC frame dimensions for sizes 8 to 30. The MC40 has only been previewed, so it has no published dimensions yet. MC is particularly relevant to builders who use KW or HB guides on surf, jigging, boat and heavier spinning rods."
            },
            {
              "type": "p",
              "text": "Fuji has redesigned the guide frame and the feet themselves. Its vertical four-leg frame is intended to release line tangles whether the guide is fitted in the usual or reversed orientation, while the shorter frame length reduces the amount of blank occupied by the guide."
            },
            {
              "type": "p",
              "text": "Fuji offers medium-duty and heavy-duty MC frames. Its December 2026 MC40 preview shows the medium-duty version."
            }
          ]
        },
        {
          "heading": "What is new about the Fuji MC guide?",
          "blocks": [
            {
              "type": "subheading",
              "text": "An upright frame designed to release tangles in both directions"
            },
            {
              "type": "p",
              "text": "Fuji's established K-series guides use a swept frame to help line loops shed from the guide. The MC ring stands upright. Fuji shaped its supports to let a loop slip off in either direction."
            },
            {
              "type": "p",
              "text": "That is potentially useful on casting and spinning rods, and particularly on layouts where a reversed guide would otherwise require a compromise in guide choice. It does not mean wind knots or wrapping around a guide can never occur; line handling, braid condition, leader connection and guide placement still matter."
            },
            {
              "type": "subheading",
              "text": "Greater rigidity without unnecessarily heavy frames"
            },
            {
              "type": "p",
              "text": "The frame has four support legs arranged over two mounting feet. Fuji's medium-duty SiC specification sheet says the medium-duty guide is about twice as strong as a KWSG of the same weight. Its heavy-duty sheet says the heavy-duty guide matches HBSG strength at about half the weight. Fuji's March 2026 announcement makes the same comparison with conventional KW guides, and calls MC's strength comparable to HB boat-rod guides."
            },
            {
              "type": "p",
              "text": "These are Fuji's published comparisons, not independent strength tests by K-Labs. They should not be interpreted as a guarantee that every MC guide or completed fishing rod will withstand twice the load."
            },
            {
              "type": "p",
              "text": "If weight matters, weigh the complete set of guides for each layout. A comparison between two stripper guides tells you little about the weight out near the tip."
            },
            {
              "type": "subheading",
              "text": "A redesigned guide foot"
            },
            {
              "type": "p",
              "text": "MC guide feet have a formed transition intended to help fine wrapping thread climb onto the foot. Fuji also adds surface texture and channels underneath the foot to improve bonding. It reports a 16% increase in pull-out strength in its own testing."
            }
          ]
        },
        {
          "heading": "Fuji MC vs KW vs HB: which guide should you choose?",
          "blocks": [
            {
              "type": "table",
              "caption": "Guide families and applications",
              "columns": [
                "Guide family",
                "Intended role",
                "What to consider on a custom build"
              ],
              "rows": [
                [
                  "Fuji KW",
                  "Established double-foot K-series design for many spinning, casting and saltwater applications",
                  "A proven choice with a familiar guide geometry and a broad range of existing layouts."
                ],
                [
                  "Fuji MC medium duty",
                  "Newer alternative to KW for light through medium-heavy applications",
                  "Consider the shorter frame, upright ring, orientation-independent tangle-release design and guide-foot construction."
                ],
                [
                  "Fuji MC heavy duty",
                  "Newer alternative to HB for medium-heavy through heavy applications",
                  "Consider for offshore builds that need substantial frame strength and a heavier ceramic ring."
                ],
                [
                  "Fuji HB",
                  "Established heavy-duty offshore and boat guide family",
                  "Remains a sensible option where a builder wants a known, proven component and its established layout."
                ]
              ]
            },
            {
              "type": "p",
              "text": "When selecting and placing guides, check the fit on your blank. The ring size, frame height, ceramic thickness, total weight and footprint must suit the rod being built. Swapping frames solely on the basis of a matching ring number can change the line path."
            },
            {
              "type": "p",
              "text": "On an ultralight or finesse spinning rod, a compact single-foot reduction and running guide system can still be more appropriate than a double-foot MC guide train. Likewise, the Fuji KR Concept uses purpose-selected reduction guide heights; MC guides should not be treated as direct substitutes for KL-H reduction guides without checking the geometry."
            }
          ]
        },
        {
          "heading": "Fuji MC medium duty vs heavy duty",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji expanded the MC range in its July 2026 autumn product announcement."
            },
            {
              "type": "table",
              "caption": "Medium- and heavy-duty SiC specifications",
              "columns": [
                "Feature",
                "MC medium duty",
                "MC heavy duty"
              ],
              "rows": [
                [
                  "Intended power range",
                  "Light to medium-heavy",
                  "Medium-heavy to heavy"
                ],
                [
                  "Manufacturer's traditional comparison",
                  "KW",
                  "HB"
                ],
                [
                  "Ceramic configuration in Fuji's SiC specification sheets",
                  "Lighter S-type SiC rings",
                  "Heavier LH/H-type SiC rings"
                ],
                [
                  "Sizes in those published sheets",
                  "8, 10, 12, 16, 20, 25, 30",
                  "8, 10, 12, 16, 20, 25"
                ],
                [
                  "Fuji's suggested tip family",
                  "MN top",
                  "HN top"
                ]
              ]
            },
            {
              "type": "p",
              "text": "The medium-duty range is the natural starting point for many builders comparing MC with conventional double-foot guides. Move to heavy duty where the intended fishing, blank power and ring durability requirements justify it — not simply because the rod carries a heavy line rating."
            },
            {
              "type": "p",
              "text": "The tip-top recommendations are starting points. Match the actual tip-tube bore, ring opening, line path and leader connection to the blank and intended guide train."
            },
            {
              "type": "subheading",
              "text": "What ring options are available?"
            },
            {
              "type": "p",
              "text": "MC stainless-frame models are listed with ceramic options including Alconite, silicon nitride II (SiN II), SiC and slim SiC in distributor catalogues. Finish, size and ceramic availability vary by individual model and market; check the exact part number before ordering."
            },
            {
              "type": "p",
              "text": "SiC and SiN II are different ceramic materials. Choose the frame and guide ring material separately. A nominal size 8 guide with a thicker ceramic insert can offer a different clear opening from another size 8 guide with a slimmer ring."
            },
            {
              "type": "p",
              "text": "For saltwater builds using heavy leaders, confirm the actual inside diameter with the leader knot in mind. Do not assume there is sufficient clearance just because the catalogue ring size looks right."
            }
          ]
        },
        {
          "heading": "Fuji MC guide size chart",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji's July 2026 medium-duty SiC technical sheet provides the following nominal frame dimensions. The heavy-duty SiC sheet lists matching frame dimensions for sizes 8–25, but the ceramic profiles differ."
            },
            {
              "type": "table",
              "caption": "Fuji MC frame dimensions in millimetres",
              "columns": [
                "Ring size",
                "Height H (mm)",
                "Foot L1 (mm)",
                "Foot L2 (mm)",
                "Length L (mm)"
              ],
              "rows": [
                [
                  "8",
                  "13.4",
                  "5.7",
                  "5.7",
                  "22.2"
                ],
                [
                  "10",
                  "16.2",
                  "7.2",
                  "7.2",
                  "27.4"
                ],
                [
                  "12",
                  "19.4",
                  "8.6",
                  "8.6",
                  "32.2"
                ],
                [
                  "16",
                  "24.3",
                  "10.1",
                  "10.1",
                  "38.7"
                ],
                [
                  "20",
                  "32.5",
                  "12.0",
                  "12.0",
                  "49.0"
                ],
                [
                  "25",
                  "43.1",
                  "14.0",
                  "14.0",
                  "59.3"
                ],
                [
                  "30",
                  "55.6",
                  "16.0",
                  "16.0",
                  "72.0"
                ]
              ]
            },
            {
              "type": "p",
              "text": "Source: Fuji's official MC medium-duty SiC specification sheet. Dimensions are guide specifications, not recommended spacing intervals. The height is Fuji's published H dimension, not necessarily the centreline of the ceramic opening. Confirm the actual part and measure the ring centre when designing a reduction train."
            },
            {
              "type": "p",
              "text": "Size 30 in the table refers to the medium-duty series. Fuji's July 2026 heavy-duty SiC sheet stops at size 25. A new MC40 has since been previewed, but its final dimensions are not included in this table."
            }
          ]
        },
        {
          "heading": "New Fuji MC40 guide: December 2026 preview",
          "blocks": [
            {
              "type": "p",
              "text": "In December 2026 Fuji published a preview of the MC40 medium-duty guide on its official video channel. The exact publication date has not been independently confirmed."
            },
            {
              "type": "p",
              "text": "As of 27 December 2026, the preview establishes that Fuji is showing an MC40 model. Final frame dimensions, ring combinations, release date, New Zealand availability and pricing have not been verified here. Do not order or specify a size 40 based on an assumed availability date."
            },
            {
              "type": "p",
              "text": "Watch Fuji's official MC40 preview."
            }
          ]
        },
        {
          "heading": "Where MC guides may make sense on New Zealand fishing rods",
          "blocks": [
            {
              "type": "p",
              "text": "Surfcasting: The medium-duty MC range is worth considering for a spinning surf rod when larger reduction guides and robust double-foot frames are appropriate. Its extended size range opens up more options for the first guides. Before replacing a KW-based surf layout, check the reel's spool diameter, reel-seat location and the actual MC frame heights, then static-test the taped layout before wrapping."
            },
            {
              "type": "p",
              "text": "Mechanical jigging and boat fishing: The heavy-duty series is especially relevant where guides need to cope with repeated high loads and a robust ring profile. Load the blank progressively and follow its natural bend; the guide family alone does not determine the rod's safe working load."
            },
            {
              "type": "p",
              "text": "Kingfish stickbait and popper rods: A strong, compact guide family is attractive for a heavier casting build with a substantial leader. Focus on leader-knot clearance, line flow and frame clearance during deflection, not just guide strength figures."
            },
            {
              "type": "p",
              "text": "Softbait rods: MC is not a default choice for a light softbait rod. Depending on blank power, braid, reel and leader, a lightweight KR-style layout may suit the rod better. Consider MC where the actual application calls for a stronger double-foot frame."
            },
            {
              "type": "p",
              "text": "Spiral-wrapped rods: MC's orientation-independent tangle-release design makes it worth examining for demanding casting layouts, but it does not eliminate the need to plan transition guides, angular positions and line clearance under load."
            },
            {
              "type": "p",
              "text": "These are application-based suggestions, not claims of K-Labs field testing or a promise that MC will outperform existing guides on any particular rod."
            }
          ]
        },
        {
          "heading": "How to space Fuji MC guides on a custom rod",
          "blocks": [
            {
              "type": "p",
              "text": "There is no universal MC guide spacing chart that is correct for every blank and reel. Even when two rods are the same length, their action, guide train, reel position and intended use can be quite different."
            },
            {
              "type": "p",
              "text": "If replacing KW or HB guides with MC, start with a documented layout rather than copying the existing measurements unquestioningly:"
            },
            {
              "type": "steps",
              "items": [
                "Identify the rod's blank power, action, fishing purpose, line and leader.",
                "Select the ring and frame types and confirm the actual frame heights and clear ring openings.",
                "For spinning rods, check the spool geometry and plan the stripper and reduction train before arranging the running guides.",
                "Calculate an initial distribution of running guides using the rod length, first guide position and intended stripper distance.",
                "Tape the guides in place and inspect the line path under progressive static loading. Check that the fishing line stays clear of the blank and frame legs.",
                "Recheck leader-knot passage and adjust positions before wrapping and finishing. Judge casting on the finished, fully cured rod. Fuji’s taped test-cast before wrapping belongs to its method for moving guides closer to the reel for PE line; the stripper guide page sets out when it applies and its limits."
              ]
            },
            {
              "type": "p",
              "text": "The K-Labs Studio Guide Spacing Calculator can establish and compare starting positions, including conventional and spiral layouts. Final guide positions must still be established on the physical blank. Use it as a starting point, not as a Fuji specification."
            },
            {
              "type": "p",
              "text": "For a worked layout, see planning a spinning rod’s guide spacing. Then use static guide testing to check where the line runs as the blank bends."
            }
          ]
        },
        {
          "heading": "Frequently asked questions",
          "blocks": [
            {
              "type": "subheading",
              "text": "Are Fuji MC guides better than KW guides?"
            },
            {
              "type": "p",
              "text": "MC uses a different frame and foot design, with Fuji claiming improved tangle release and greater strength at similar weight for its medium-duty SiC variant. Whether it is better for your application depends on the rod, guide geometry, blank, reel, budget and availability. KW remains a legitimate option."
            },
            {
              "type": "subheading",
              "text": "Are Fuji MC guides suitable for braid?"
            },
            {
              "type": "p",
              "text": "Yes. Choose the ceramic type and actual ring opening to accommodate the braid, leader and connection knot. Inspect the line path and guide surfaces before permanently fitting the train."
            },
            {
              "type": "subheading",
              "text": "Are Fuji MC guides titanium?"
            },
            {
              "type": "p",
              "text": "The 2026 MC specification sheets discussed here specify stainless-steel frames. Do not assume a dark finish or premium ring means titanium. Check the exact part number for any subsequent versions."
            },
            {
              "type": "subheading",
              "text": "Can I replace KW guides with MC guides without changing spacing?"
            },
            {
              "type": "p",
              "text": "Not automatically. The guide's frame dimensions and line path may differ, even with the same nominal ring size. Tape the new guides to the blank, reassess the reduction train and static-test before final installation."
            },
            {
              "type": "subheading",
              "text": "Is Fuji MC40 available in New Zealand?"
            },
            {
              "type": "p",
              "text": "Fuji previewed MC40 in December 2026. A confirmed New Zealand release date, price and local stock were not established by our research. Obtain a current quotation from your supplier before committing to a build."
            },
            {
              "type": "subheading",
              "text": "What is the difference between medium-duty and heavy-duty MC guides?"
            },
            {
              "type": "p",
              "text": "The medium-duty series targets KW-type applications with a lighter ring configuration. The heavy-duty series combines the MC frame with heavier ceramic profiles for more demanding applications, as an alternative to HB."
            }
          ]
        },
        {
          "heading": "K-Labs perspective",
          "blocks": [
            {
              "type": "p",
              "text": "To compare a KW or HB with an MC, tape each guide in turn at the same mark on the blank. Measure the foot length and ring centre, then check the line path under load with each guide. Keep the layout that suits the blank, reel and line."
            },
            {
              "type": "p",
              "text": "Save the guide codes and the distance from the tip to each ring centre with your final layout. That gives you a starting point if you need to replace a damaged guide."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: MC design announcement, 13 March 2026"
            },
            {
              "type": "p",
              "text": "Fuji: autumn product announcement, 16 July 2026"
            },
            {
              "type": "p",
              "text": "Fuji: MC medium-duty SiC technical specification"
            },
            {
              "type": "p",
              "text": "Fuji: MC heavy-duty SiC technical specification"
            },
            {
              "type": "p",
              "text": "Fuji: MC40 preview, 18 December 2026 (NZ time)"
            },
            {
              "type": "p",
              "text": "Anglers Resource: MC range and model options"
            },
            {
              "type": "p",
              "text": "Mud Hole: listed MC ring, size and frame variants"
            },
            {
              "type": "p",
              "text": "Product information checked 27 December 2026. Manufacturer performance claims are attributed to Fuji; local availability and independent field performance are not asserted."
            }
          ]
        }
      ]
    },
    {
      "id": "rod-building-glossary",
      "source": "Owner-supplied K-Labs Rod Building Glossary. Corrected 27 December 2026: up-locking and down-locking reel seats; Fuji KB, KL, KT and KW entries from Fuji’s 2023 reference guide specifications (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf); ERN and DBI from the Common Cents System definitions (https://www.common-cents.info/); duplicate K-Series and KR entries cross-referenced.",
      "category": "glossary",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Rod Building Glossary",
      "summary": "An A–Z reference to terminology used in custom fishing rod building and its components.",
      "aliases": [
        "rod building terms",
        "rod-building terminology",
        "custom rod building definitions",
        "fishing rod building glossary"
      ],
      "tags": [
        "glossary",
        "rod building terms",
        "rod-building terminology"
      ],
      "related": [],
      "sections": [
        {
          "id": "glossary-index",
          "heading": "A–Z index",
          "blocks": [
            {
              "type": "glossary-index",
              "items": [
                {
                  "letter": "A",
                  "id": "glossary-a"
                },
                {
                  "letter": "B",
                  "id": "glossary-b"
                },
                {
                  "letter": "C",
                  "id": "glossary-c"
                },
                {
                  "letter": "D",
                  "id": "glossary-d"
                },
                {
                  "letter": "E",
                  "id": "glossary-e"
                },
                {
                  "letter": "F",
                  "id": "glossary-f"
                },
                {
                  "letter": "G",
                  "id": "glossary-g"
                },
                {
                  "letter": "H",
                  "id": "glossary-h"
                },
                {
                  "letter": "I",
                  "id": "glossary-i"
                },
                {
                  "letter": "J",
                  "id": "glossary-j"
                },
                {
                  "letter": "K",
                  "id": "glossary-k"
                },
                {
                  "letter": "L",
                  "id": "glossary-l"
                },
                {
                  "letter": "M",
                  "id": "glossary-m"
                },
                {
                  "letter": "N",
                  "id": "glossary-n"
                },
                {
                  "letter": "O",
                  "id": "glossary-o"
                },
                {
                  "letter": "P",
                  "id": "glossary-p"
                },
                {
                  "letter": "Q",
                  "id": "glossary-q"
                },
                {
                  "letter": "R",
                  "id": "glossary-r"
                },
                {
                  "letter": "S",
                  "id": "glossary-s"
                },
                {
                  "letter": "T",
                  "id": "glossary-t"
                },
                {
                  "letter": "U",
                  "id": "glossary-u"
                },
                {
                  "letter": "V",
                  "id": "glossary-v"
                },
                {
                  "letter": "W",
                  "id": "glossary-w"
                },
                {
                  "letter": "X",
                  "id": "glossary-x"
                },
                {
                  "letter": "Y",
                  "id": "glossary-y"
                },
                {
                  "letter": "Z",
                  "id": "glossary-z"
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-a",
          "heading": "A",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Action",
                  "definition": "Describes where and how a rod bends under load.",
                  "href": "/knowledge/what-is-the-difference-between-rod-power-and-action/"
                },
                {
                  "term": "Action Angle (AA)",
                  "definition": "A measured angle used to describe rod action in the Common Cents System."
                },
                {
                  "term": "Adhesive",
                  "definition": "A bonding material used to secure rod components."
                },
                {
                  "term": "Alconite",
                  "definition": "A ceramic guide-ring material used in Fuji guides."
                },
                {
                  "term": "Alignment Marks",
                  "definition": "Small marks showing how rod sections should line up."
                },
                {
                  "term": "Aluminium Oxide",
                  "definition": "A ceramic material commonly used for guide rings."
                },
                {
                  "term": "Anodising",
                  "definition": "A protective surface treatment applied to aluminium components."
                },
                {
                  "term": "Arbor",
                  "definition": "A sleeve or spacer used to fit a reel seat onto a rod blank.",
                  "href": "/knowledge/what-are-reel-seat-arbors-and-why-are-they-used/"
                },
                {
                  "term": "Assembly",
                  "definition": "The process of fitting and securing rod components."
                },
                {
                  "term": "Asymmetrical Wrap",
                  "definition": "A decorative thread pattern that differs on opposite sides of the blank."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-b",
          "heading": "B",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Backbone",
                  "definition": "A term sometimes used to describe a rod's strength or resistance to bending."
                },
                {
                  "term": "Baitcasting Rod",
                  "definition": "A rod designed for use with a baitcasting reel."
                },
                {
                  "term": "Balance Point",
                  "definition": "The point at which a rod or assembled outfit balances.",
                  "href": "/knowledge/how-do-i-check-rod-balance-before-bonding-grips/"
                },
                {
                  "term": "Belly",
                  "definition": "The middle section of a fishing rod."
                },
                {
                  "term": "Bending Curve",
                  "definition": "The shape a rod takes when placed under load."
                },
                {
                  "term": "Blank",
                  "definition": "The unfinished rod shaft before components are fitted."
                },
                {
                  "term": "Blank Diameter",
                  "definition": "The outside measurement across a rod blank."
                },
                {
                  "term": "Blank Finish",
                  "definition": "The outer surface coating or appearance of a rod blank."
                },
                {
                  "term": "Blank Wall",
                  "definition": "The material forming the hollow tube of a rod blank."
                },
                {
                  "term": "Bonding",
                  "definition": "Joining components together using adhesive."
                },
                {
                  "term": "Bore",
                  "definition": "The internal hole through a grip, reel seat or fitting."
                },
                {
                  "term": "Braided Line",
                  "definition": "Fishing line made from multiple interwoven fibres.",
                  "href": "/knowledge/how-do-i-select-guides-for-braid-and-leader-knots/"
                },
                {
                  "term": "Build Specification",
                  "definition": "The recorded details of a custom rod's design and components."
                },
                {
                  "term": "Butt",
                  "definition": "The lower end of a fishing rod."
                },
                {
                  "term": "Butt Cap",
                  "definition": "A protective fitting attached to the end of the handle.",
                  "href": "/knowledge/how-do-i-choose-a-butt-cap/"
                },
                {
                  "term": "Butt Diameter",
                  "definition": "The diameter of the blank at its lower end."
                },
                {
                  "term": "Butt Guide",
                  "definition": "The guide nearest the reel, also called the stripper guide.",
                  "href": "/knowledge/where-should-the-stripper-guide-sit-on-a-spinning-rod/"
                },
                {
                  "term": "Butt Joint",
                  "definition": "A connection where two sections meet end to end."
                },
                {
                  "term": "Butt Wrap",
                  "definition": "A decorative thread wrap on the lower portion of a rod."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-c",
          "heading": "C",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Carbon Fibre",
                  "definition": "A strong, lightweight material widely used in rod blanks."
                },
                {
                  "term": "Carbon Scrim",
                  "definition": "A reinforcing layer within a composite blank."
                },
                {
                  "term": "Casting Guide",
                  "definition": "A guide designed for a rod used with an overhead reel."
                },
                {
                  "term": "Casting Weight",
                  "definition": "The recommended weight range of lures or casting loads.",
                  "href": "/knowledge/what-does-a-rod-s-casting-weight-rating-tell-me/"
                },
                {
                  "term": "CCS",
                  "definition": "Common Cents System, a method of measuring rod characteristics."
                },
                {
                  "term": "Ceramic Insert",
                  "definition": "The hard, smooth ring fitted inside many fishing rod guides."
                },
                {
                  "term": "Chevron Wrap",
                  "definition": "A decorative thread pattern forming repeated V shapes."
                },
                {
                  "term": "Choke Guide",
                  "definition": "The guide marking the transition from reduction guides to running guides.",
                  "href": "/knowledge/what-is-a-choke-point-in-spinning-guide-layouts/"
                },
                {
                  "term": "Choke Point",
                  "definition": "The position where a spinning rod's line-reduction system ends.",
                  "href": "/knowledge/what-is-a-choke-point-in-spinning-guide-layouts/"
                },
                {
                  "term": "Clear Coat",
                  "definition": "A transparent protective coating."
                },
                {
                  "term": "Closed Length",
                  "definition": "The length of a rod when packed or collapsed."
                },
                {
                  "term": "Cold Cure",
                  "definition": "Hardening of an adhesive or coating at a relatively low temperature."
                },
                {
                  "term": "Colour Preserver",
                  "definition": "A treatment used to help wrapping thread retain its original colour.",
                  "href": "/knowledge/complete-rod-building-guide/thread-finish/"
                },
                {
                  "term": "Common Cents Frequency (CCF)",
                  "definition": "A measurement of rod vibration frequency under specified test conditions."
                },
                {
                  "term": "Component",
                  "definition": "An individual part used in a rod build."
                },
                {
                  "term": "Composite Blank",
                  "definition": "A blank made using more than one type of reinforcing material."
                },
                {
                  "term": "Compression",
                  "definition": "A force that squeezes or shortens a material."
                },
                {
                  "term": "Concentric",
                  "definition": "Having parts arranged around the same centre."
                },
                {
                  "term": "Cork",
                  "definition": "A natural material commonly used for rod grips.",
                  "href": "/knowledge/how-do-i-choose-between-cork-and-eva-grips/"
                },
                {
                  "term": "Cork Composite",
                  "definition": "Cork mixed with binding materials to form a grip material."
                },
                {
                  "term": "Cork Ring",
                  "definition": "A section of cork used to construct a grip."
                },
                {
                  "term": "Cross Wrap",
                  "definition": "A decorative thread pattern formed by crossing threads around the blank.",
                  "href": "/knowledge/diamond-cross-wrap-layout/"
                },
                {
                  "term": "Cure Time",
                  "definition": "The time required for an adhesive or finish to harden."
                },
                {
                  "term": "Custom Rod",
                  "definition": "A fishing rod built to a selected specification rather than a standard factory configuration."
                },
                {
                  "term": "Customer Build",
                  "definition": "A rod constructed to an individual customer's requirements."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-d",
          "heading": "D",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Decal",
                  "definition": "A printed graphic or marking applied to a rod blank."
                },
                {
                  "term": "Defined Bending Index (DBI)",
                  "definition": "The Common Cents System listing that combines a rod's ERN (power) and Action Angle (action) for quick comparison."
                },
                {
                  "term": "Deflection",
                  "definition": "The amount a rod bends from its unloaded position."
                },
                {
                  "term": "Deflection Test",
                  "definition": "A test measuring how a rod bends under a controlled load."
                },
                {
                  "term": "Diameter",
                  "definition": "The distance across a circular component or blank."
                },
                {
                  "term": "Diameter Reduction",
                  "definition": "The decrease in blank diameter along its length."
                },
                {
                  "term": "Diamond Wrap",
                  "definition": "A decorative thread pattern forming diamond shapes.",
                  "href": "/knowledge/diamond-cross-wrap-layout/"
                },
                {
                  "term": "Double-Foot Guide",
                  "definition": "A guide with two attachment feet.",
                  "href": "/knowledge/what-is-the-difference-between-single-foot-and-double-foot-guides/"
                },
                {
                  "term": "Downlocking Reel Seat",
                  "definition": "A reel seat whose locking nut and moving hood sit at the butt end of the seat. The reel foot goes into the fixed hood at the tip end first. Compare up-locking."
                },
                {
                  "term": "DPS Reel Seat",
                  "definition": "A widely used Fuji tubular reel seat design."
                },
                {
                  "term": "Dry Fit",
                  "definition": "Assembling components temporarily before applying adhesive.",
                  "href": "/knowledge/complete-rod-building-guide/preparation-and-dry-fit/"
                },
                {
                  "term": "Drying Motor",
                  "definition": "A motor that rotates a rod while wrapping finish cures."
                },
                {
                  "term": "Durability",
                  "definition": "A component's ability to resist wear and damage."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-e",
          "heading": "E",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Effective Rod Number (ERN)",
                  "definition": "A Common Cents System number for a rod's power: the higher the number, the greater the power."
                },
                {
                  "term": "Elastic Recovery",
                  "definition": "A material's ability to return to its original shape after bending."
                },
                {
                  "term": "Epoxy Adhesive",
                  "definition": "A two-part bonding material used to secure rod components.",
                  "href": "/knowledge/what-is-the-difference-between-rod-building-epoxy-adhesive-and-thread-finish/"
                },
                {
                  "term": "Epoxy Finish",
                  "definition": "A protective coating commonly applied over thread wraps.",
                  "href": "/knowledge/what-is-the-difference-between-rod-building-epoxy-adhesive-and-thread-finish/"
                },
                {
                  "term": "EVA",
                  "definition": "Ethylene-vinyl acetate foam, widely used for rod grips.",
                  "href": "/knowledge/how-do-i-choose-between-cork-and-eva-grips/"
                },
                {
                  "term": "Exposed Blank Reel Seat",
                  "definition": "A reel seat allowing part of the blank to remain exposed.",
                  "href": "/knowledge/should-i-use-an-exposed-blank-reel-seat/"
                },
                {
                  "term": "Extension Butt",
                  "definition": "A removable or additional section used to extend a rod handle."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-f",
          "heading": "F",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Fast Action",
                  "definition": "A rod action in which bending is concentrated towards the tip."
                },
                {
                  "term": "Feather Inlay",
                  "definition": "A decorative design using feathers beneath a clear finish."
                },
                {
                  "term": "Ferrule",
                  "definition": "The joint connecting sections of a multi-piece rod.",
                  "href": "/knowledge/why-does-a-ferrule-joint-loosen-during-fishing/"
                },
                {
                  "term": "Ferrule Fit",
                  "definition": "How securely two rod sections connect."
                },
                {
                  "term": "Ferrule Gap",
                  "definition": "The visible space between sections of certain fitted ferrules."
                },
                {
                  "term": "Fibreglass",
                  "definition": "Glass-fibre reinforcement used to manufacture rod blanks.",
                  "href": "/knowledge/what-is-the-difference-between-graphite-and-fibreglass-blanks/"
                },
                {
                  "term": "Fighting Butt",
                  "definition": "A rear handle extension providing extra support when fighting fish."
                },
                {
                  "term": "Filament",
                  "definition": "An individual fibre used in a material or thread."
                },
                {
                  "term": "Finish",
                  "definition": "The protective coating applied to thread wraps or other rod surfaces."
                },
                {
                  "term": "Finish Build-Up",
                  "definition": "The thickness of coating applied over a wrap."
                },
                {
                  "term": "Finish Levelling",
                  "definition": "The process of allowing a coating to settle into an even surface."
                },
                {
                  "term": "Flex",
                  "definition": "The bending movement of a rod under load."
                },
                {
                  "term": "Foregrip",
                  "definition": "The grip located forward of the reel seat."
                },
                {
                  "term": "Frame",
                  "definition": "The metal structure supporting a guide ring."
                },
                {
                  "term": "Frequency",
                  "definition": "The rate at which a rod oscillates or vibrates."
                },
                {
                  "term": "Fuji K-Series",
                  "definition": "A family of rod guides designed with features that help reduce line tangling."
                },
                {
                  "term": "Fuji KR Concept",
                  "definition": "A guide-train system using high-frame reduction guides and smaller running guides.",
                  "href": "/knowledge/what-is-the-kr-concept-guide-system/"
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-g",
          "heading": "G",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Gap Filling",
                  "definition": "Using an adhesive to fill spaces between fitted components."
                },
                {
                  "term": "Gimbal",
                  "definition": "A shaped fitting on the rod butt used with a matching fighting belt or holder."
                },
                {
                  "term": "Gimbal Cap",
                  "definition": "A butt cap incorporating a gimbal fitting."
                },
                {
                  "term": "Glass Fibre",
                  "definition": "The reinforcing material used in fibreglass composites."
                },
                {
                  "term": "Graphite",
                  "definition": "A common trade description for carbon-fibre rod blank materials.",
                  "href": "/knowledge/what-is-the-difference-between-graphite-and-fibreglass-blanks/"
                },
                {
                  "term": "Grip",
                  "definition": "The part of the handle designed to be held."
                },
                {
                  "term": "Grip Bore",
                  "definition": "The internal opening through a grip."
                },
                {
                  "term": "Grip Diameter",
                  "definition": "The measurement across the outside of a grip."
                },
                {
                  "term": "Grip Length",
                  "definition": "The distance from one end of a grip to the other."
                },
                {
                  "term": "Grip Profile",
                  "definition": "The external shape and contour of a grip."
                },
                {
                  "term": "Guide",
                  "definition": "A fitting that directs fishing line along the rod."
                },
                {
                  "term": "Guide Alignment",
                  "definition": "Positioning guides along the intended line path.",
                  "href": "/knowledge/how-do-i-check-whether-a-guide-train-is-aligned/"
                },
                {
                  "term": "Guide Foot",
                  "definition": "The part of a guide attached to the blank with thread."
                },
                {
                  "term": "Guide Foot Preparation",
                  "definition": "Smoothing or shaping a guide foot before wrapping."
                },
                {
                  "term": "Guide Frame",
                  "definition": "The metal structure connecting a guide ring to its foot."
                },
                {
                  "term": "Guide Height",
                  "definition": "The distance from the blank to the guide ring's centre or another stated reference point."
                },
                {
                  "term": "Guide Ring",
                  "definition": "The ring fitted in a guide frame, through which the line passes. Its clear bore, the inside diameter, is smaller than its size number.",
                  "href": "/knowledge/how-do-i-choose-guide-ring-material/"
                },
                {
                  "term": "Guide Size",
                  "definition": "A manufacturer's size designation for a guide or its ring.",
                  "href": "/knowledge/what-does-guide-size-numbering-mean/"
                },
                {
                  "term": "Guide Spacing",
                  "definition": "The distances between guides along a rod.",
                  "href": "/knowledge/how-do-i-determine-guide-spacing-on-a-spinning-rod/"
                },
                {
                  "term": "Guide Train",
                  "definition": "The complete arrangement of guides along a fishing rod.",
                  "href": "/knowledge/what-is-the-difference-between-spinning-and-casting-guide-trains/"
                },
                {
                  "term": "Guide Wrap",
                  "definition": "Thread wrapped around a guide foot to secure it to the blank."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-h",
          "heading": "H",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Handle Assembly",
                  "definition": "The complete grip, reel seat and butt arrangement."
                },
                {
                  "term": "Handle Length",
                  "definition": "The measured length of a rod handle using specified reference points."
                },
                {
                  "term": "Hardener",
                  "definition": "The component mixed with resin to initiate curing."
                },
                {
                  "term": "Helical Wrap",
                  "definition": "A thread pattern that follows a spiral around the blank."
                },
                {
                  "term": "High-Frame Guide",
                  "definition": "A guide with a relatively tall frame."
                },
                {
                  "term": "High-Modulus Carbon",
                  "definition": "Carbon reinforcement with relatively high stiffness."
                },
                {
                  "term": "Hook Keeper",
                  "definition": "A small fitting used to secure a hook or lure when the rod is not in use.",
                  "href": "/knowledge/how-do-i-select-a-hook-keeper/"
                },
                {
                  "term": "Hook Keeper Wrap",
                  "definition": "Thread securing a hook keeper to the blank."
                },
                {
                  "term": "Hoop Strength",
                  "definition": "A tube's ability to resist forces that deform or crush its circular shape."
                },
                {
                  "term": "Hybrid Blank",
                  "definition": "A rod blank combining different materials or construction approaches."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-i",
          "heading": "I",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Inch",
                  "definition": "A unit of length equal to 25.4 millimetres."
                },
                {
                  "term": "Inlay",
                  "definition": "Decorative material incorporated into a rod's surface or threadwork."
                },
                {
                  "term": "Insert",
                  "definition": "A component fitted inside another part, such as a guide ring or reel seat spacer."
                },
                {
                  "term": "Inside Diameter (ID)",
                  "definition": "The internal measurement across a hole or tube."
                },
                {
                  "term": "Interference Fit",
                  "definition": "A tight fit where components press together."
                },
                {
                  "term": "Intermediate Wrap",
                  "definition": "A thread wrap located between guides or other main fittings."
                },
                {
                  "term": "Internal Ferrule",
                  "definition": "A joint using an internal connecting section."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-j",
          "heading": "J",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Jigging Rod",
                  "definition": "A rod designed for working jigs vertically or through the water."
                },
                {
                  "term": "Jigging Weight",
                  "definition": "A manufacturer's recommended jig-weight range."
                },
                {
                  "term": "Joint",
                  "definition": "The connection between rod sections or components."
                },
                {
                  "term": "Joint Alignment",
                  "definition": "Positioning joined rod sections in the intended orientation."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-k",
          "heading": "K",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "K-Series Guide",
                  "definition": "See Fuji K-Series."
                },
                {
                  "term": "KB Guide",
                  "definition": "A Fuji K-Series guide. In Fuji’s 2023 KR spinning examples it sits at the belly position, after the tall KL-H reduction guides and before the KT running guides."
                },
                {
                  "term": "KL Guide",
                  "definition": "A Fuji K-Series guide. Fuji's 2023 spinning examples use KL guides for the largest reduction guides nearest the reel."
                },
                {
                  "term": "KR Guide Train",
                  "definition": "See Fuji KR Concept."
                },
                {
                  "term": "KT Guide",
                  "definition": "A compact Fuji K-Series guide. Fuji's 2023 spinning examples place KT guides nearest the tip."
                },
                {
                  "term": "KW Guide",
                  "definition": "A Fuji K-Series guide. Fuji's 2023 baitcasting example uses a KW as the butt guide."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-l",
          "heading": "L",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Laminate",
                  "definition": "Layers of reinforcing material bonded together to form a composite."
                },
                {
                  "term": "Layup",
                  "definition": "The arrangement of fibre layers used to manufacture a rod blank."
                },
                {
                  "term": "Leader",
                  "definition": "A section of line attached between the main line and the lure or terminal rig."
                },
                {
                  "term": "Line Angle",
                  "definition": "The angle fishing line takes as it passes through or between guides."
                },
                {
                  "term": "Line Class",
                  "definition": "A manufacturer's indication of the line strength or rating suited to a rod."
                },
                {
                  "term": "Line Clearance",
                  "definition": "The distance between fishing line and the rod blank under specified conditions."
                },
                {
                  "term": "Line Rating",
                  "definition": "The manufacturer's recommended line range for a rod."
                },
                {
                  "term": "Line Twist",
                  "definition": "Unwanted twisting of fishing line around its length."
                },
                {
                  "term": "Loading",
                  "definition": "The bending force applied to a rod during casting or fighting a fish."
                },
                {
                  "term": "Locking Hood",
                  "definition": "The movable fitting that clamps a reel foot into its seat."
                },
                {
                  "term": "Locking Nut",
                  "definition": "The threaded part used to tighten a reel seat."
                },
                {
                  "term": "Longitudinal Fibre",
                  "definition": "Reinforcing fibre running along the length of a blank."
                },
                {
                  "term": "Lure Rating",
                  "definition": "The recommended lure-weight range for a rod."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-m",
          "heading": "M",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Mandrel",
                  "definition": "The shaped core around which composite material is formed during blank manufacture."
                },
                {
                  "term": "Matte Finish",
                  "definition": "A surface finish with little shine."
                },
                {
                  "term": "Medium Action",
                  "definition": "A rod action with bending extending farther down the blank than a fast-action design."
                },
                {
                  "term": "Medium Power",
                  "definition": "A rod power classification between light and heavy categories."
                },
                {
                  "term": "Metric",
                  "definition": "A measurement system using units such as millimetres, centimetres and metres."
                },
                {
                  "term": "Micro Guide",
                  "definition": "A guide with a particularly small ring."
                },
                {
                  "term": "Millimetre (mm)",
                  "definition": "A unit of length equal to one-thousandth of a metre."
                },
                {
                  "term": "Modulus",
                  "definition": "A measure of material stiffness."
                },
                {
                  "term": "Multi-Piece Rod",
                  "definition": "A rod made from two or more connecting sections."
                },
                {
                  "term": "Multi-Start Thread",
                  "definition": "A decorative wrapping technique using multiple threads laid simultaneously."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-n",
          "heading": "N",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Natural Cork",
                  "definition": "Cork material obtained from cork oak bark."
                },
                {
                  "term": "New Guide Concept (NGC)",
                  "definition": "A Fuji approach to guide layouts using reduction and running-guide sections."
                },
                {
                  "term": "Nickel Silver",
                  "definition": "A copper alloy sometimes used for decorative rod hardware."
                },
                {
                  "term": "Non-Slip Grip",
                  "definition": "A grip surface designed to reduce slipping when wet."
                },
                {
                  "term": "Nylon Thread",
                  "definition": "A commonly used material for rod guide and decorative wraps."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-o",
          "heading": "O",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Offset Guide",
                  "definition": "A guide positioned away from the blank's normal guide centreline.",
                  "href": "/knowledge/what-is-an-offset-stripper-guide/"
                },
                {
                  "term": "One-Piece Rod",
                  "definition": "A rod constructed from one continuous blank."
                },
                {
                  "term": "Open Bridge Wrap",
                  "definition": "A decorative wrapping technique leaving visible spaces between thread elements."
                },
                {
                  "term": "Outside Diameter (OD)",
                  "definition": "The external distance across a circular component."
                },
                {
                  "term": "Overhead Rod",
                  "definition": "A rod designed for a reel mounted above the blank."
                },
                {
                  "term": "Overwrap",
                  "definition": "Thread or reinforcing material wrapped over an existing structure."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-p",
          "heading": "P",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Parabolic Action",
                  "definition": "A bending characteristic involving a broad, progressive curve through much of the rod."
                },
                {
                  "term": "PE Rating",
                  "definition": "A line-size designation commonly used for braided fishing line."
                },
                {
                  "term": "Permanent Bond",
                  "definition": "A connection intended to remain fixed during normal use."
                },
                {
                  "term": "Pigment",
                  "definition": "Colouring material added to resin, finish or another medium."
                },
                {
                  "term": "Pilot Hole",
                  "definition": "A small initial hole made to guide further drilling."
                },
                {
                  "term": "Plug",
                  "definition": "A component used to close, support or connect part of a rod assembly."
                },
                {
                  "term": "Plug Ferrule",
                  "definition": "A ferrule using a connecting insert fitted inside adjoining rod sections."
                },
                {
                  "term": "Polished Finish",
                  "definition": "A smooth, reflective surface treatment."
                },
                {
                  "term": "Polyurethane",
                  "definition": "A polymer used in certain rod components and coatings."
                },
                {
                  "term": "Power",
                  "definition": "The relative force required to bend a rod.",
                  "href": "/knowledge/what-is-the-difference-between-rod-power-and-action/"
                },
                {
                  "term": "Power Rating",
                  "definition": "A manufacturer's classification such as ultralight, medium or heavy."
                },
                {
                  "term": "Prepreg",
                  "definition": "Fibre reinforcement supplied with resin already incorporated."
                },
                {
                  "term": "Progressive Action",
                  "definition": "A bending characteristic where increasing load engages more of the rod."
                },
                {
                  "term": "Progressive Spiral",
                  "definition": "A spiral guide layout using a gradual transition around the blank."
                },
                {
                  "term": "Protective Finish",
                  "definition": "A coating applied to help resist wear, moisture or damage."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-q",
          "heading": "Q",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Quick-Release Gimbal",
                  "definition": "A gimbal arrangement designed for convenient engagement or release."
                },
                {
                  "term": "Quote",
                  "definition": "The price and specification offered for a proposed rod build. A fixed-price quote holds once accepted; an estimate is a best guess that can change with the work."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-r",
          "heading": "R",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Reaming",
                  "definition": "Enlarging the internal bore of a component to achieve the required fit.",
                  "href": "/knowledge/complete-rod-building-guide/grip-reamers/"
                },
                {
                  "term": "Rear Grip",
                  "definition": "The section of handle behind the reel seat."
                },
                {
                  "term": "Recovery",
                  "definition": "The return of a bent rod towards its original position.",
                  "href": "/knowledge/what-does-blank-recovery-speed-mean/"
                },
                {
                  "term": "Reduction Guide",
                  "definition": "A guide used to progressively control line coming from a spinning reel.",
                  "href": "/knowledge/what-is-the-difference-between-reduction-guides-and-running-guides/"
                },
                {
                  "term": "Reduction Train",
                  "definition": "The group of guides managing line movement before the running guides."
                },
                {
                  "term": "Reel Foot",
                  "definition": "The mounting portion of a reel held by the reel seat."
                },
                {
                  "term": "Reel Seat",
                  "definition": "The fitting that attaches a reel securely to a fishing rod.",
                  "href": "/knowledge/how-do-i-choose-the-correct-reel-seat-size/"
                },
                {
                  "term": "Reel Seat Hood",
                  "definition": "The part of a reel seat that grips one end of the reel foot."
                },
                {
                  "term": "Reel Seat Insert",
                  "definition": "A fitted section within or beneath a reel seat assembly."
                },
                {
                  "term": "Reel Seat Position",
                  "definition": "The location of the reel seat along the rod blank."
                },
                {
                  "term": "Refurbishment",
                  "definition": "Repairing or renewing existing rod components or finishes."
                },
                {
                  "term": "Resin",
                  "definition": "A polymer material used to bond composite fibres or form a coating."
                },
                {
                  "term": "Resin Content",
                  "definition": "The proportion of resin within a composite material."
                },
                {
                  "term": "Ring Insert",
                  "definition": "The wear-resistant lining fitted into a guide frame."
                },
                {
                  "term": "Rod Blank",
                  "definition": "The basic shaft from which a fishing rod is built."
                },
                {
                  "term": "Rod Butt",
                  "definition": "The lower end of a rod or its handle assembly."
                },
                {
                  "term": "Rod Dryer",
                  "definition": "Equipment that rotates a rod while finish cures."
                },
                {
                  "term": "Rod Length",
                  "definition": "The overall length of an assembled fishing rod."
                },
                {
                  "term": "Rod Power",
                  "definition": "A classification of a rod's resistance to bending.",
                  "href": "/knowledge/what-is-the-difference-between-rod-power-and-action/"
                },
                {
                  "term": "Rod Tip",
                  "definition": "The uppermost section of a fishing rod."
                },
                {
                  "term": "Running Guide",
                  "definition": "A smaller guide positioned after the reduction system or along the tip section.",
                  "href": "/knowledge/what-is-the-difference-between-reduction-guides-and-running-guides/"
                },
                {
                  "term": "Running Train",
                  "definition": "The group of running guides between the reduction section and tip-top."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-s",
          "heading": "S",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Saltwater Resistance",
                  "definition": "A material's ability to withstand exposure to saltwater conditions."
                },
                {
                  "term": "Satin Finish",
                  "definition": "A smooth surface with a subdued sheen."
                },
                {
                  "term": "Scrim",
                  "definition": "Reinforcing material used to improve a blank's structural properties."
                },
                {
                  "term": "Section",
                  "definition": "One individual piece of a multi-piece rod."
                },
                {
                  "term": "Section Alignment",
                  "definition": "Correctly orienting the sections of an assembled rod."
                },
                {
                  "term": "Shim",
                  "definition": "A spacer used to achieve the correct fit between parts."
                },
                {
                  "term": "Shore Hardness",
                  "definition": "A scale used to measure the hardness of materials such as rubber."
                },
                {
                  "term": "Shrink Tubing",
                  "definition": "Tubing that contracts when heated, sometimes used over rod handles."
                },
                {
                  "term": "SiC",
                  "definition": "Silicon carbide, a hard ceramic used for guide rings.",
                  "href": "/knowledge/how-do-i-choose-guide-ring-material/"
                },
                {
                  "term": "Single-Foot Guide",
                  "definition": "A guide secured to the blank by one attachment foot.",
                  "href": "/knowledge/what-is-the-difference-between-single-foot-and-double-foot-guides/"
                },
                {
                  "term": "Sleeve",
                  "definition": "A tubular component fitted over or inside another part."
                },
                {
                  "term": "Slow Action",
                  "definition": "A rod action where bending extends relatively far towards the butt."
                },
                {
                  "term": "Solid Tip",
                  "definition": "A rod tip made from solid material rather than a hollow tube."
                },
                {
                  "term": "Spigot Ferrule",
                  "definition": "A joint using an internal connecting section between rod sections."
                },
                {
                  "term": "Spine",
                  "definition": "A preferred bending tendency that can be detected in some rod blanks.",
                  "href": "/knowledge/should-guides-follow-the-blank-s-spine/"
                },
                {
                  "term": "Spine Finding",
                  "definition": "Testing a blank to identify its preferred bending tendency."
                },
                {
                  "term": "Spinning Rod",
                  "definition": "A rod designed for use with a spinning reel mounted beneath the blank."
                },
                {
                  "term": "Spiral Guide Layout",
                  "definition": "A casting rod guide arrangement that transitions from above to below the blank.",
                  "href": "/knowledge/what-is-a-spiral-wrapped-casting-rod/"
                },
                {
                  "term": "Spiral Wrap",
                  "definition": "A guide layout that rotates the line path around a casting rod blank.",
                  "href": "/knowledge/what-is-a-spiral-wrapped-casting-rod/"
                },
                {
                  "term": "Split Grip",
                  "definition": "A handle with separated grip sections and an exposed area between them.",
                  "href": "/knowledge/how-do-i-plan-a-split-grip-layout/"
                },
                {
                  "term": "Static Load Test",
                  "definition": "Testing a rod under load to evaluate guide positions and line clearance."
                },
                {
                  "term": "Static Testing",
                  "definition": "Assessing a rod's bending behaviour without casting it.",
                  "href": "/knowledge/what-is-static-guide-testing/"
                },
                {
                  "term": "Stiffness",
                  "definition": "A material or rod's resistance to bending."
                },
                {
                  "term": "Stripper Guide",
                  "definition": "The first guide nearest the reel.",
                  "href": "/knowledge/where-should-the-stripper-guide-sit-on-a-spinning-rod/"
                },
                {
                  "term": "Structural Wrap",
                  "definition": "Thread wrapping used primarily to secure or reinforce a component."
                },
                {
                  "term": "Surf Rod",
                  "definition": "A rod designed for casting and fishing from beaches or shorelines."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-t",
          "heading": "T",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Taper",
                  "definition": "The change in diameter along a blank or component."
                },
                {
                  "term": "Taper Rate",
                  "definition": "How quickly diameter changes over a measured length."
                },
                {
                  "term": "Tapered Grip",
                  "definition": "A grip that changes in diameter along its length."
                },
                {
                  "term": "Tension",
                  "definition": "A pulling force applied to a material or component."
                },
                {
                  "term": "Thread",
                  "definition": "Fine material used to secure guides or create decorative wraps."
                },
                {
                  "term": "Thread Burnishing",
                  "definition": "Smoothing and closing gaps between adjacent thread turns."
                },
                {
                  "term": "Thread Carriage",
                  "definition": "A device used to hold and feed thread during wrapping."
                },
                {
                  "term": "Thread Inlay",
                  "definition": "Decorative thread incorporated within another wrap."
                },
                {
                  "term": "Thread Packing",
                  "definition": "Moving adjacent thread turns together to eliminate gaps."
                },
                {
                  "term": "Thread Tension",
                  "definition": "The pulling force applied to wrapping thread.",
                  "href": "/knowledge/how-tight-should-rod-wrapping-thread-be/"
                },
                {
                  "term": "Thread Tunnel",
                  "definition": "An unwanted gap beneath wrapping thread, often near a guide foot.",
                  "href": "/knowledge/what-causes-thread-tunnels-beside-guide-feet/"
                },
                {
                  "term": "Tip Diameter",
                  "definition": "The outside diameter of the blank near its upper end."
                },
                {
                  "term": "Tip Section",
                  "definition": "The upper section of a fishing rod."
                },
                {
                  "term": "Tip-Over-Butt Ferrule",
                  "definition": "A joint where the upper section fits over the lower section."
                },
                {
                  "term": "Tip-Top",
                  "definition": "The guide fitted at the very end of a rod.",
                  "href": "/knowledge/how-do-i-select-a-tip-top-guide/"
                },
                {
                  "term": "Tip-Top Tube",
                  "definition": "The tubular part of the tip-top that fits onto the blank."
                },
                {
                  "term": "Titanium Frame",
                  "definition": "A guide frame manufactured from titanium.",
                  "href": "/knowledge/should-i-use-titanium-guide-frames/"
                },
                {
                  "term": "Tolerance",
                  "definition": "The permitted variation from a specified measurement."
                },
                {
                  "term": "Torzite",
                  "definition": "A Fuji ceramic material used in premium guide rings.",
                  "href": "/knowledge/how-do-i-choose-guide-ring-material/"
                },
                {
                  "term": "Trigger Grip",
                  "definition": "A reel seat or handle incorporating a finger trigger for casting control."
                },
                {
                  "term": "Trim Band",
                  "definition": "A narrow decorative thread band."
                },
                {
                  "term": "Tubular Blank",
                  "definition": "A hollow rod blank."
                },
                {
                  "term": "Two-Part Epoxy",
                  "definition": "An adhesive or coating formed by mixing resin and hardener."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-u",
          "heading": "U",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Ultralight Power",
                  "definition": "A rod classification intended for relatively light loads."
                },
                {
                  "term": "Underbinding",
                  "definition": "Thread applied beneath guide feet, often for protection or appearance."
                },
                {
                  "term": "Underwrap",
                  "definition": "A protective or decorative thread layer beneath a guide."
                },
                {
                  "term": "Unidirectional Carbon",
                  "definition": "Carbon reinforcement with fibres predominantly aligned in one direction."
                },
                {
                  "term": "Up-Locking Reel Seat",
                  "definition": "A reel seat whose locking nut and moving hood sit at the tip end of the seat. The reel foot goes into the fixed hood at the butt end first. Compare down-locking."
                },
                {
                  "term": "UV Resistance",
                  "definition": "A material's ability to withstand damage from ultraviolet light."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-v",
          "heading": "V",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Varnish",
                  "definition": "A protective liquid coating sometimes used on traditional rod builds."
                },
                {
                  "term": "Vertical Jigging",
                  "definition": "Working a jig predominantly beneath a boat."
                },
                {
                  "term": "Vibration Damping",
                  "definition": "The reduction of oscillation or vibration in a material or rod."
                },
                {
                  "term": "Void",
                  "definition": "An unwanted empty space within an adhesive bond or composite material."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-w",
          "heading": "W",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Wall Thickness",
                  "definition": "The distance between a blank's inner and outer surfaces."
                },
                {
                  "term": "Weight Distribution",
                  "definition": "How mass is arranged along a rod."
                },
                {
                  "term": "Whipping",
                  "definition": "Wrapping thread around a rod to secure or decorate components."
                },
                {
                  "term": "Winding Check",
                  "definition": "A trim fitting used where a grip meets the rod blank.",
                  "href": "/knowledge/what-is-a-winding-check/"
                },
                {
                  "term": "Winding Check Diameter",
                  "definition": "The internal size of a winding check."
                },
                {
                  "term": "Winding Machine",
                  "definition": "Equipment used to rotate a rod during wrapping."
                },
                {
                  "term": "Winding Thread",
                  "definition": "Thread used for attaching guides and creating decorative wraps."
                },
                {
                  "term": "Wrap",
                  "definition": "Thread applied around a blank or component."
                },
                {
                  "term": "Wrap Finish",
                  "definition": "A protective coating applied over thread wrapping.",
                  "href": "/knowledge/complete-rod-building-guide/thread-finish/"
                },
                {
                  "term": "Wrap Pattern",
                  "definition": "The design formed by decorative threadwork."
                },
                {
                  "term": "Wrapping Jig",
                  "definition": "A support device used to hold a rod during thread wrapping."
                },
                {
                  "term": "Wrapping Tension",
                  "definition": "The controlled pulling force applied to wrapping thread."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-x",
          "heading": "X",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "X-Pattern Wrap",
                  "definition": "A decorative thread design forming repeated crossing X shapes."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-y",
          "heading": "Y",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Y-Frame Guide",
                  "definition": "A guide with a frame shaped broadly like the letter Y."
                },
                {
                  "term": "Yarn Inlay",
                  "definition": "A decorative design incorporating yarn into a wrap."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-z",
          "heading": "Z",
          "blocks": [
            {
              "type": "glossary",
              "items": [
                {
                  "term": "Zigzag Wrap",
                  "definition": "A decorative thread pattern forming a repeated zigzag design."
                }
              ]
            }
          ]
        },
        {
          "id": "glossary-note",
          "heading": "Using the glossary",
          "blocks": [
            {
              "type": "p",
              "text": "Definitions are intended as a general reference. Manufacturer specifications and terminology may vary. Always follow the recommendations for the particular blank, guide, reel seat or component being used."
            }
          ]
        }
      ],
      "published": "2026-12-08",
      "metaDescription": "An A–Z glossary of custom fishing rod building terms: blanks, guides, reel seats, grips, wraps and finishes, with links to the articles that explain each.",
      "seoTitle": "Rod Building Glossary: Fishing Rod Terms A–Z | K-Labs Studio"
    },
    {
      "id": "how-to-remove-dents-from-eva-fishing-rod-grips",
      "source": "Mud Hole: choosing the right grip material (https://help.mudhole.com/en-US/choosing-the-right-grip-material-5014503) | Independent builder’s steam trial on EVA (Japanese blog) (https://tomozoufreedom.com/post-1610/). Checked 27 Dec 2026.",
      "category": "repairs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How to remove dents from EVA fishing rod grips",
      "summary": "Take the pressure off and give the EVA time first; some shallow marks recover. Gentle steam is a cautious second step, for sound grips only, with no guarantee.",
      "aliases": [
        "EVA grip compression marks",
        "steam a fishing rod grip"
      ],
      "related": [],
      "sections": [
        {
          "heading": "Start without heat",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Remove whatever caused the dent: a tight strap, a narrow rod holder or a rack.",
                "Clean the grip gently and let it rest, unloaded, for a few days.",
                "Check it again. Shallow pressure marks sometimes lift on their own."
              ]
            },
            {
              "type": "p",
              "text": "Mud Hole’s guidance on grip materials says EVA can compress slightly over time if left under constant pressure in rod holders, and describes that as a cosmetic issue rather than a functional one. So a shallow mark on a sound grip does not need fixing at all."
            }
          ]
        },
        {
          "heading": "If the mark remains: a cautious steam trial",
          "blocks": [
            {
              "type": "p",
              "text": "Some builders use gentle steam to lift a persistent mark, and an independent builder has published a steam trial on EVA. That is one person’s result, not a supplier instruction: foam grades and adhesives differ, and there is no dependable time or guarantee."
            },
            {
              "type": "steps",
              "items": [
                "Do not steam a grip if you do not know what adhesive holds it, or if the mark is close to a joint, check or seat: heat and moisture can weaken some adhesives. Try it first on a scrap of similar EVA if you have one.",
                "Support the rod securely, with the dented area easy to reach.",
                "Use a steady, purpose-made steam source, and keep hands and face out of the plume.",
                "Pass the edge of the steam briefly over the mark, then take it away.",
                "Let it cool and dry before judging the result. Repeat only with care."
              ]
            },
            {
              "type": "caution",
              "text": "Keep steam off epoxy joints, the blank finish, the reel seat, decals and joins. Do not soak the grip, enclose it in steam or hold it above boiling water. Stop if the surface changes sheen, softens, shrinks or the grip moves."
            }
          ]
        },
        {
          "heading": "When steam will not help",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Cuts, tears or missing foam.",
                "Hard, scorched or permanently crushed patches.",
                "A grip that has come loose on the blank: that is a repair."
              ]
            },
            {
              "type": "p",
              "text": "For prevention, loosen tight storage straps, use broad padded supports and do not leave a rod resting on one narrow point. Grip care is also covered in the complete rod-building guide."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Mud Hole: choosing the right grip material"
            },
            {
              "type": "p",
              "text": "Independent builder’s steam trial on EVA (Japanese blog)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The steam trial is an individual builder’s report, cited as an example, not a proven method."
            }
          ]
        }
      ],
      "seoTitle": "How to Remove Dents from EVA Rod Grips | K-Labs Studio",
      "metaDescription": "Removing dents from EVA rod grips: rest the grip first, what Mud Hole says about compression, a cautious steam method, and when a grip needs replacing.",
      "published": "2026-12-06"
    },
    {
      "id": "keeping-glue-where-it-belongs-on-a-rod-handle",
      "source": "K-Labs Complete Guide to Custom Rod Building, handle assembly and reel seat arbors | Flex Coat: cork ring clamp instructions (PDF) (https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf). Checked 27 Dec 2026.",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Keeping glue where it belongs on a rod handle",
      "summary": "Coat the bore and blank, not only the final mark, so glue is not pushed ahead of the grip. Seal both reel seat ends without leaving gaps.",
      "aliases": [
        "grip epoxy coverage",
        "reel seat glue gaps"
      ],
      "related": [],
      "sections": [
        {
          "heading": "Why glue ends up in the wrong place",
          "blocks": [
            {
              "type": "p",
              "text": "A grip is a snug sliding fit. Glue put only at the final mark is pushed ahead of the grip as it slides, and the bore behind it stays dry. The grip reaches its mark looking fine, with a bead of squeeze-out, but most of its length is not bonded."
            },
            {
              "type": "figure",
              "src": "/assets/knowledge/starved-grip-bore.svg",
              "alt": "Two sections through a grip on a blank. Glue placed only at the final mark is pushed ahead as a bead, leaving the bore dry. With blank and bore both coated, glue fills the full contact length.",
              "caption": "Glue placed only at the mark is pushed ahead of the grip. Coat the bore and the blank along the whole contact length.",
              "width": 720,
              "height": 380
            }
          ]
        },
        {
          "heading": "Grips, step by step",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Dry-fit the grip and mark two points: where it first starts to grip the blank, and where it must stop.",
                "Have a clean rest ready for the rod before mixing.",
                "Wet the inside of the bore as far as you can reach with a suitable applicator.",
                "Coat the blank from the first-contact mark to the final mark.",
                "Slide the grip on steadily with a slight turn.",
                "If it reaches the mark with a dry edge and you know the glue was swept ahead, back it off while the epoxy is workable and recoat.",
                "Lift excess away with a clean stick, working outwards, then a lint-free wipe."
              ]
            }
          ]
        },
        {
          "heading": "Reel seats",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Build tape bands for the seat. The complete guide’s chapter 5 gives an example to start from: bands about 15–20 mm wide with 10–15 mm of clear blank between them, and the outer bands set back from the seat ends. Adjust for the actual seat.",
                "Spread epoxy over the blank between the bands and inside the seat bore.",
                "Slide the seat on, then make a continuous ring of epoxy at each end, between blank and seat.",
                "Inspect both end rings all round with a light before any grip or check covers them.",
                "Clean excess outwards with a clean stick, leaving the sealing ring in place."
              ]
            },
            {
              "type": "p",
              "text": "A narrow tape mask outside the bond line can catch drips, if it is lifted before the epoxy sets. A trim ring or winding check is a finish over a sealed joint; it is not a substitute for the epoxy seal. Tape bands are one arbor system among several; where the seat maker supplies an arbor, follow its instructions. Keep glue out of any drain or vent path the handle is designed to have."
            },
            {
              "type": "p",
              "text": "The full procedure is in the complete rod-building guide, and arbors are explained in what reel-seat arbors do."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: cork ring clamp instructions (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "Gluing Rod Grips and Reel Seats Without a Mess | K-Labs Studio",
      "metaDescription": "How to glue rod grips and reel seats cleanly: coating the bore and blank, why glue only at the mark starves the joint, seat band spacing, seals and clean-up.",
      "published": "2026-12-06",
      "tags": [
        "reel seat",
        "epoxy",
        "handle",
        "glue control"
      ]
    },
    {
      "id": "how-to-practise-wrapping-a-rod-guide",
      "source": "K-Labs Complete Guide to Custom Rod Building, guide thread wrapping.",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How to practise wrapping a rod guide",
      "summary": "Practise starting, packing and tying off a guide wrap on scrap blank with a spare guide, then test it and repeat until the wrap holds without loosening.",
      "aliases": [
        "guide wrap practice",
        "pull-through loop guide wrapping"
      ],
      "related": [
        "how-tight-should-rod-wrapping-thread-be",
        "why-do-thread-wraps-have-gaps",
        "what-causes-thread-tunnels-beside-guide-feet"
      ],
      "sections": [
        {
          "heading": "Set up",
          "blocks": [
            {
              "type": "p",
              "text": "Use a sound spare guide and a length of scrap blank. Tape the guide on, and pull some thread through the tensioner by hand to check the drag feels even."
            }
          ]
        },
        {
          "heading": "Start and climb the foot",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Trap the thread start under several tight turns, then trim the tag.",
                "Climb the foot with each turn touching the last.",
                "Once the foot is held, stop, pinch the thread and remove the tape.",
                "Close any gaps with a smooth burnishing tool."
              ]
            }
          ]
        },
        {
          "heading": "Tie off",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "With a few turns to go, fold a piece of fine line in half.",
                "Lay both legs flat on the blank and wrap over both, with the loop at the finishing end and the free tails at the starting end.",
                "Cut the thread, pass the end through the loop and pull both tails together towards the start.",
                "Trim the tag close without touching the blank or the next wraps."
              ]
            },
            {
              "type": "p",
              "text": "Diagrams of the start and the pull-through tie-off are in chapter 8 of the complete guide."
            }
          ]
        },
        {
          "heading": "Test the practice wrap",
          "blocks": [
            {
              "type": "p",
              "text": "Turn the scrap and gently try to move the guide. Redo the wrap if the tag lifts, the thread unwinds or the foot moves. Repeat until you can stop and restart without the thread going slack."
            },
            {
              "type": "p",
              "text": "Tension, gaps and tunnels each have their own page; the full method is in the complete rod-building guide."
            }
          ]
        }
      ],
      "seoTitle": "How to Practise Wrapping a Rod Guide | K-Labs Studio",
      "metaDescription": "Practise rod guide wrapping on scrap blank: setting tension, starting the wrap, climbing the foot, the pull-through tie-off, and testing your practice wrap.",
      "published": "2026-12-06"
    },
    {
      "id": "comparing-solid-and-tubular-carbon-blanks",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Comparing solid and tubular carbon blanks at the bench",
      "seoTitle": "Solid vs Tubular (Hollow) Carbon Blanks Compared | K-Labs Studio",
      "summary": "Solid carbon is usually heavier and thinner for its power and resists crushing; tubular is usually lighter. Compare matched models, not the section alone.",
      "metaDescription": "Solid vs tubular carbon rod blanks: weight, diameter, crush resistance and feel, what the section alone cannot tell you, and how to compare two blanks.",
      "aliases": [
        "Comparing solid and tubular carbon blanks",
        "solid carbon vs hollow carbon",
        "solid tip rod",
        "tubular blank",
        "solid carbon blank pros and cons"
      ],
      "tags": [
        "blanks",
        "materials",
        "carbon"
      ],
      "source": "CTS: blank technology, internal ferrules and helix core (https://ctsfishing.com/technology/) | K-Labs: solid carbon vs hollow carbon (https://klabs.co.nz/solid-carbon-vs-hollow-carbon-nz/) | K-Labs: carbon tonnage explained (https://klabs.co.nz/carbon-tonnage-24t-30t-36t-explained-nz/). Checked 27 Dec 2026.",
      "related": [
        "what-is-the-difference-between-graphite-and-fibreglass-blanks",
        "what-does-blank-recovery-speed-mean",
        "how-do-i-compare-fast-and-moderate-action-blanks",
        "how-do-i-select-a-tip-top-guide"
      ],
      "sections": [
        {
          "heading": "The trade-offs",
          "blocks": [
            {
              "type": "p",
              "text": "A tubular blank puts its fibre in a wall around a hollow core, where it does the most for stiffness. A solid blank fills the centre too. That gives each a set of general tendencies, but the fibre, resin, taper and wall design of an individual model matter as much as the section."
            },
            {
              "type": "table",
              "caption": "Solid and tubular carbon, general tendencies",
              "columns": [
                "Factor",
                "Solid",
                "Tubular"
              ],
              "rows": [
                [
                  "Weight for a given power",
                  "Usually heavier",
                  "Usually lighter"
                ],
                [
                  "Diameter for a given power",
                  "Thinner",
                  "Thicker"
                ],
                [
                  "Local crushing, from a pinch or a clamp",
                  "Resists it: there is no hollow to collapse",
                  "Depends on hoop strength in the wall"
                ],
                [
                  "Impact, a knock against a hard edge",
                  "Depends on the material and design, not the section alone",
                  "Depends on the material and design, not the section alone"
                ],
                [
                  "Recovery after a bend",
                  "Depends on mass and stiffness along the blank; compare matched models",
                  "As for solid"
                ],
                [
                  "Typical uses",
                  "Fine bite-detection tips, heavy jigging and boat rods",
                  "Most casting and spinning blanks"
                ]
              ]
            },
            {
              "type": "p",
              "text": "Crush resistance is why tubular makers work on hoop strength. CTS describes its carbon helical core as the most effective way to keep a tubular blank’s cross-section stable under bending, and says hoop strength stops the blank creasing like a drinking straw or ovalising under load. That is about the wall holding its shape; it does not make a tubular blank more or less tough against a knock than a solid one."
            }
          ]
        },
        {
          "heading": "Solid tips",
          "blocks": [
            {
              "type": "p",
              "text": "Many light rods join a short solid tip to a tubular blank, giving a very fine, soft tip for bite detection with a light, responsive butt. The tip-top must then fit a very small tip diameter; see choosing a tip-top guide."
            }
          ]
        },
        {
          "heading": "Comparing two blanks",
          "blocks": [
            {
              "type": "table",
              "caption": "A comparison sheet to fill in",
              "columns": [
                "Measure",
                "Blank A",
                "Blank B"
              ],
              "rows": [
                [
                  "Length and pieces",
                  "",
                  ""
                ],
                [
                  "Weight",
                  "",
                  ""
                ],
                [
                  "Tip and butt diameter",
                  "",
                  ""
                ],
                [
                  "Rated lure and line",
                  "",
                  ""
                ],
                [
                  "Flick test, same length and rated power: return and settling",
                  "",
                  ""
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Recovery is explained in what blank recovery speed describes, materials in graphite versus fibreglass blanks, and bend profile in comparing fast and moderate rod blanks. K-Labs’ solid and hollow carbon article covers fishing use in New Zealand."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CTS: blank technology, internal ferrules and helix core"
            },
            {
              "type": "p",
              "text": "K-Labs: solid carbon vs hollow carbon"
            },
            {
              "type": "p",
              "text": "K-Labs: carbon tonnage explained"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-12-02"
    },
    {
      "id": "recording-a-rod-tip-repair",
      "category": "repairs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What to record when a rod tip breaks",
      "seoTitle": "Rod Tip Repair: Re-Tipping Method and Records | K-Labs Studio",
      "summary": "Record the damage and length lost, check the blank unloaded before cutting, size the new tip-top at the new tip and compare guide stations before and after.",
      "metaDescription": "Rod tip repair: inspect the blank unloaded first, record the break and length lost, size the tip-top tube, and compare guide stations before and after.",
      "aliases": [
        "Recording a rod tip repair",
        "broken rod tip repair",
        "re-tip a fishing rod",
        "replace rod tip top",
        "rod tip shortened"
      ],
      "tags": [
        "repairs",
        "tip-tops",
        "records"
      ],
      "source": "Mud Hole: replacing a tip-top (https://mudhole.com/blogs/tips-tricks/6-simple-steps-to-replace-a-tip-top) | K-Labs: how to replace a damaged rod tip (https://klabs.co.nz/how-to-replace-a-damaged-rod-tip-step-by-step-guide/) | K-Labs: Rod Revival repair service (https://klabs.co.nz/revival/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-select-a-tip-top-guide",
        "when-is-replacement-better-than-repair",
        "how-do-i-document-a-repair-before-starting",
        "what-does-guide-size-numbering-mean"
      ],
      "sections": [
        {
          "heading": "At intake",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Photograph the break and the tip section.",
                "Record whether the tip-top, its ring or the blank failed, and whether any guide was lost with the broken piece.",
                "Record the original length, from a build sheet or the maker’s specification, and the length now.",
                "Measure and record every guide station from the broken end before anything is cut, so the before and after can be compared."
              ]
            },
            {
              "type": "p",
              "text": "Before any cut, heat or load, inspect the blank unloaded. Look and feel along it for cracks, crushed or flattened spots, lifted fibres or a soft or crunching feel when it is flexed gently by hand. If you find any, or the damage runs further than you can see, stop and refer the blank to its maker or an experienced repairer rather than loading it to find out."
            }
          ]
        },
        {
          "heading": "The re-tip, in summary",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Cut back to sound blank, square, with a fine-toothed blade, rotating the blank as you cut so the fibres do not splinter.",
                "Measure the new tip’s outside diameter where the tube will sit. Mud Hole explains that tip-top tubes are sized in 64ths of an inch, so a size 6 tube is 6/64 in, about 2.4 mm.",
                "Choose a tip-top with that tube size and a ring to suit the running guides; see choosing a tip-top guide.",
                "Fit it with the adhesive the tip-top or blank maker specifies. With hot-melt tip-top cement, warm the stick and the tube, not the blank, keeping any flame moving so the tube is not scorched.",
                "Align the ring with the guides before the adhesive sets."
              ]
            },
            {
              "type": "caution",
              "text": "Cutting or sanding carbon and glass makes fine dust. Work over a damp cloth or with extraction, wear a dust mask and eye protection, and clean up with a damp wipe rather than compressed air."
            },
            {
              "type": "caution",
              "text": "To remove an old tip-top, Mud Hole advises gentle heat on the tube and pulling it straight off, never twisting, because twisting can split the blank. Find out what holds the part before you apply heat. Tip-tops are usually fixed with hot-melt cement, which softens with gentle heat, but some are bonded with epoxy and some are also thread-wrapped. Ask the rod or blank maker, or look at the build record. If the adhesive is unknown, warm the tube in short passes and try a straight pull after each one. If it will not move after a few passes, stop: more heat risks the blank. Cut the tube away carefully or refer the rod rather than keep heating. Keep all heat off the bare blank and within any limit the blank maker gives."
            }
          ]
        },
        {
          "heading": "After the repair",
          "blocks": [
            {
              "type": "table",
              "caption": "Before and after record",
              "columns": [
                "Item",
                "Before",
                "After"
              ],
              "rows": [
                [
                  "Overall length",
                  "",
                  ""
                ],
                [
                  "Tip-top: tube and ring size",
                  "",
                  ""
                ],
                [
                  "Each guide station, measured from the tip",
                  "",
                  ""
                ],
                [
                  "Static check near the tip",
                  "",
                  ""
                ]
              ]
            },
            {
              "type": "p",
              "text": "Cutting back shortens the span from the tip-top to the first guide by the length lost; it does not lengthen it. Two cases, with illustrative figures, show what to compare."
            },
            {
              "type": "table",
              "caption": "Two re-tip cases, illustrative figures in millimetres",
              "columns": [
                "Case",
                "Before",
                "After",
                "What to check"
              ],
              "rows": [
                [
                  "20 mm lost, first guide intact",
                  "Tip to guide 1: 100; guide 1 to guide 2: 120",
                  "Tip to guide 1: 80; guide 1 to guide 2: 120",
                  "The first span is now shorter than the next. Usually acceptable; confirm with a static check"
                ],
                [
                  "Break takes guide 1, cut back to 150 mm from the old tip",
                  "Guide 1 at 100, guide 2 at 220 from the old tip",
                  "Tip to guide 2: 70; one guide fewer",
                  "Whether the remaining tip spans still keep the line clear, and whether a guide should be moved or added"
                ]
              ]
            },
            {
              "type": "p",
              "text": "Do a static check; if the line touches the blank near the tip, or turns sharply at one guide, move a guide or add one. Explain the lost length and any change in feel to the customer. The tip-top itself is covered in choosing a tip-top guide. Whether to re-tip at all is covered in when to replace a rod part instead of repairing it, size numbers in what rod guide size numbers mean, and intake records in documenting a repair before starting. The K-Labs tip replacement guide gives a step-by-step walkthrough."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Mud Hole: replacing a tip-top"
            },
            {
              "type": "p",
              "text": "K-Labs: how to replace a damaged rod tip"
            },
            {
              "type": "p",
              "text": "K-Labs: Rod Revival repair service"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-12-02"
    },
    {
      "id": "how-do-i-prevent-a-reel-seat-from-rotating",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How to stop a reel seat rotating",
      "seoTitle": "How to Stop a Reel Seat Rotating on the Blank | K-Labs Studio",
      "summary": "Bond the seat to the blank, not to the tape: fitted arbors, bare-blank gaps for the epoxy, structural rod-building epoxy and a full seal at each end.",
      "metaDescription": "How to stop a reel seat turning on the blank: why seats rotate, arbors with bare-blank bond areas, the right epoxy, end seals, and what to do if one moves.",
      "aliases": [
        "How do I prevent a reel seat from rotating?",
        "prevent a reel seat from rotating",
        "reel seat spinning on blank",
        "reel seat turns on rod"
      ],
      "tags": [
        "reel seats",
        "handles",
        "adhesives",
        "reel seat spinning on blank"
      ],
      "source": "K-Labs complete guide, ch. 5 (arbors and seals) | Flex Coat: rod builders epoxy glue | Fuji: DPS reel seat specifications (PDF). Checked 27 Dec 2026.",
      "related": [
        "why-does-my-reel-loosen-in-the-seat",
        "what-are-reel-seat-arbors-and-why-are-they-used",
        "how-do-i-choose-the-correct-reel-seat-size",
        "can-i-reuse-a-reel-seat-after-removal"
      ],
      "sections": [
        {
          "heading": "Why seats rotate",
          "blocks": [
            {
              "type": "p",
              "text": "A seat stays put when epoxy joins its bore to the blank. It turns when that bond is weak or missing. The causes are almost always in the assembly, and almost all of them are preventable."
            },
            {
              "type": "table",
              "caption": "Causes of a rotating reel seat",
              "columns": [
                "Cause",
                "Prevention"
              ],
              "rows": [
                [
                  "A full sleeve of tape, with no bare blank for the epoxy to grip",
                  "Use separate tape bands with bare blank between them"
                ],
                [
                  "Arbors that are loose or rock in the bore",
                  "Build each band until the seat slides on snugly, and dry-fit it"
                ],
                [
                  "Voids: epoxy did not reach all the way round",
                  "Coat the blank and bore fully, and turn the seat on as you slide it"
                ],
                [
                  "Wrong adhesive, such as a thin finish or a glue not sold for structural bonding",
                  "Use a structural rod-building epoxy made for handles and seats. A short pot life is a working-time limit, not the wrong chemistry: make sure it leaves time to seat and align the part"
                ],
                [
                  "Unsealed ends, letting water in along the blank",
                  "Complete a full epoxy seal round each end of the seat"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Fitting a seat that stays put",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Measure the seat bore and the blank at each planned support position.",
                "Build tape bands or fit commercial arbors at those positions, leaving stretches of bare blank between them for the epoxy to join the blank to the seat bore directly.",
                "Dry-fit the seat with the reel. It should slide on without force and not rock.",
                "Mark the alignment of the seat with the guides and the spine you have chosen.",
                "Mix the epoxy as its maker specifies. Flex Coat’s rod builders epoxy glue, for example, gives 20 minutes’ pot life and full strength in 2 hours.",
                "Coat the blank and bands, slide the seat on with a slight turning motion, and align it to your mark.",
                "Make a full ring of epoxy at each end of the seat, and check all the way round in good light for gaps.",
                "Hold the seat straight and leave it undisturbed until the epoxy has cured as its maker states."
              ]
            },
            {
              "type": "p",
              "text": "The complete guide’s reel seat chapter covers this with dimensions, end seals and inspection, and what reel seat arbors are explains their job."
            }
          ]
        },
        {
          "heading": "If a seat has already turned",
          "blocks": [
            {
              "type": "p",
              "text": "A seat that turns with the reel locked in it has lost its bond, and the joint can admit water. It will not be fixed by running thin glue into the ends. The repair is to remove the seat and refit it properly, or replace it; see whether a reel seat can be reused after removal. If the reel moves in a seat that is itself firm, that is a different fault, covered in why a reel loosens in the seat."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: rod builders epoxy glue"
            },
            {
              "type": "p",
              "text": "Fuji: DPS reel seat specifications (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "can-i-reuse-a-reel-seat-after-removal",
      "category": "repairs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Can a reel seat be reused after removal?",
      "seoTitle": "Can You Reuse a Reel Seat After Removing It? | K-Labs Studio",
      "summary": "Sometimes, if it came off undamaged and fits the new build. Most seats are bonded for good, so reject any cracked, distorted or heat-damaged seat.",
      "metaDescription": "Whether a removed reel seat can be reused: why removal often damages it, what to inspect, how to decide reuse, hold or reject, and when a new seat is cheaper.",
      "aliases": [
        "Can I reuse a reel seat after removal?",
        "reuse a reel seat after removal",
        "remove a reel seat",
        "salvage a reel seat",
        "reuse old reel seat"
      ],
      "tags": [
        "repairs",
        "reel seats",
        "handles"
      ],
      "source": "Fuji: DPS reel seat specifications (PDF) | K-Labs complete guide, ch. 5 (arbors and seals) and ch. 6 (handle assembly). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-prevent-a-reel-seat-from-rotating",
        "how-do-i-choose-the-correct-reel-seat-size",
        "what-are-reel-seat-arbors-and-why-are-they-used"
      ],
      "sections": [
        {
          "heading": "The short answer",
          "blocks": [
            {
              "type": "p",
              "text": "A reel seat is bonded to the blank with structural epoxy and is not designed to come off. If it does come off in one piece, it can sometimes be reused, but the removal itself is the usual cause of damage. Decide whether the seat is worth saving before you start, because the method that saves the blank and the method that saves the seat are often different."
            }
          ]
        },
        {
          "heading": "How seats come off, and what each method risks",
          "blocks": [
            {
              "type": "table",
              "caption": "Removal approaches",
              "columns": [
                "Approach",
                "Risk to the seat",
                "Risk to the blank"
              ],
              "rows": [
                [
                  "Cut the seat away",
                  "Seat is lost",
                  "Low if you cut only the seat and stop short of the blank"
                ],
                [
                  "Heat to soften the epoxy",
                  "Plastic and graphite seats can soften, distort or crack",
                  "Heat can damage the blank’s resin and finish"
                ],
                [
                  "Drive it off after the bond is broken",
                  "Hoods and threads can bend",
                  "The blank can be crushed or split"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "If the blank is the valuable part, cutting the old seat away is usually the safest choice. If you do use heat, check the seat maker’s and the adhesive maker’s guidance first, and the blank maker’s heat limit, because the blank is under the seat. Keep heat gentle and brief, and stop if the seat starts to soften or discolour. Never use a flame on a graphite or plastic seat."
            }
          ]
        },
        {
          "heading": "Reuse, hold or reject",
          "blocks": [
            {
              "type": "table",
              "caption": "Inspecting a removed seat",
              "columns": [
                "Check",
                "Reuse if",
                "Reject if"
              ],
              "rows": [
                [
                  "Barrel",
                  "No cracks, whitening or distortion",
                  "Any crack, or the barrel is out of round"
                ],
                [
                  "Hoods",
                  "Both hoods hold the reel foot firmly",
                  "A hood is bent, cracked or loose"
                ],
                [
                  "Threads and nut",
                  "The nut runs the full length smoothly by hand",
                  "Threads are stripped, cross-threaded or melted"
                ],
                [
                  "Bore",
                  "Old epoxy and arbor can be removed back to a clean bore",
                  "Residue cannot be removed without damaging the bore"
                ],
                [
                  "Fit to the new build",
                  "The bore, length and reel foot match the new blank and reel",
                  "The seat does not suit the new blank or reel"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "If you cannot see or measure the bore because of residue, hold the decision until it is clean. Compare the measured bore and length with the seat maker’s drawing, such as Fuji’s DPS specifications, and dry-fit the reel. A seat that fits only after force, or that rocks on its new arbors, is not a reuse candidate."
            }
          ]
        },
        {
          "heading": "When a new seat is the better choice",
          "blocks": [
            {
              "type": "list",
              "items": [
                "The seat was heated, and you cannot be sure the barrel is undamaged.",
                "Cleaning the bore will take longer than the seat is worth.",
                "The new blank needs a different bore or length.",
                "The rod is going to a customer, and you cannot confirm the seat’s history."
              ]
            },
            {
              "type": "p",
              "text": "Fitting a seat to a new build, with arbors and full end seals, is covered in the complete guide’s reel seat chapter and handle assembly chapter. For sizing, see choosing the correct reel seat size."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: DPS reel seat specifications (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-prepare-a-blank-before-bonding-a-grip",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Preparing a blank before bonding a rod grip",
      "seoTitle": "How to Prepare a Rod Blank Before Gluing a Grip | K-Labs Studio",
      "summary": "Dry-fit the grip, remove contamination, lightly abrade the bond area where the finish allows, clean off the dust as the adhesive maker says, then glue.",
      "metaDescription": "Preparing a rod blank before gluing a grip: dry fit, light abrasion where the finish allows, cleaning to the adhesive maker’s instructions, coating cautions.",
      "aliases": [
        "How do I prepare a blank before bonding a grip?",
        "prepare blank for gluing grip",
        "sand blank before epoxy",
        "rod grip glue preparation",
        "clean blank before epoxy"
      ],
      "tags": [
        "handles",
        "adhesives",
        "preparation"
      ],
      "source": "WEST SYSTEM: epoxy problem solver (https://www.westsystem.com/instruction/epoxy-problem-solver-faq/) | Flex Coat: Rod Builders Epoxy Glue (https://flexcoat.com/products/rod-builders-epoxy-glue) | Flex Coat: cork ring clamp instructions (PDF) (https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf). Checked 27 Dec 2026. K-Labs complete guide, ch. 6.",
      "related": [
        "keeping-glue-where-it-belongs-on-a-rod-handle",
        "what-are-reel-seat-arbors-and-why-are-they-used",
        "how-do-i-inspect-a-new-blank-before-building",
        "how-should-i-measure-a-tapered-grip"
      ],
      "sections": [
        {
          "heading": "The usual preparation",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Dry-fit the grip and mark where each end sits on the blank.",
                "Wipe off any oil, grease or handling marks first, with the cleaner the adhesive maker names, so abrasion does not drive contamination into the surface.",
                "Lightly abrade the bond area between the marks, where the blank maker allows it, to give the epoxy a key. Stop short of the marks so no scratches show.",
                "Remove the dust. Use the solvent or cleaner the adhesive maker specifies if it calls for one, with a clean cloth, and let it dry.",
                "Keep fingers off the cleaned surface and glue within the time the adhesive maker allows."
              ]
            },
            {
              "type": "p",
              "text": "WEST SYSTEM’s guidance for epoxy bonding is the general version of this: a clean, dry, sanded surface, contamination avoided after preparation, and a solvent wipe where needed. Its fish-eye troubleshooting names fingerprints and cloths treated with fabric softener as contaminants."
            }
          ]
        },
        {
          "heading": "Blank finishes",
          "blocks": [
            {
              "type": "caution",
              "text": "Some blanks have a painted, clear-coated or special finish that should not be sanded through, and some makers say how to prepare it. Check the blank maker’s instructions first, and if there are none for the finish, ask. Never sand into the carbon or glass fibres."
            }
          ]
        },
        {
          "heading": "The grip side",
          "blocks": [
            {
              "type": "p",
              "text": "Clean the grip bore too. Cork can be brushed out; EVA and foam may need the cleaner the adhesive maker approves for them. The bore should be a snug, even fit on the blank. Flex Coat’s cork assembly instructions ream the rings to the taper before gluing."
            },
            {
              "type": "p",
              "text": "Gluing and glue control are covered in the complete guide’s handle chapter and in keeping glue where it belongs on a rod handle. Seat arbors are covered in what reel-seat arbors do."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "WEST SYSTEM: epoxy problem solver"
            },
            {
              "type": "p",
              "text": "Flex Coat: Rod Builders Epoxy Glue"
            },
            {
              "type": "p",
              "text": "Flex Coat: cork ring clamp instructions (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-does-a-rod-bend-unevenly",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why a fishing rod bends unevenly",
      "seoTitle": "Why Does My Rod Bend Unevenly? Causes and Checks | K-Labs Studio",
      "summary": "Usually it is the blank’s designed action or a ferrule’s stiffer overlap. A sudden kink or flat spot that was not there before can be damage: stop and check.",
      "metaDescription": "Why a rod bends unevenly: designed action, ferrule overlap, guide spacing and damage, how to tell them apart with a static check, and when to stop using it.",
      "aliases": [
        "Why does a rod bend unevenly?",
        "a rod bend unevenly",
        "rod has a flat spot when bent",
        "rod bends wrong",
        "rod kink under load"
      ],
      "tags": [
        "troubleshooting",
        "performance",
        "blanks"
      ],
      "source": "K-Labs complete guide, ch. 3 (blank inspection) and ch. 7 (static check) | Fuji: 2023 reference guide specifications | Scott Fly Rods: care and maintenance | Orvis. Checked 27 Dec 2026.",
      "related": [
        "what-is-the-difference-between-rod-power-and-action",
        "what-is-static-guide-testing",
        "why-does-a-ferrule-joint-loosen-during-fishing",
        "why-does-my-rod-cast-poorly-despite-premium-components"
      ],
      "sections": [
        {
          "heading": "Four causes that look alike",
          "blocks": [
            {
              "type": "p",
              "text": "“Uneven” can mean four quite different things, and only one of them is a fault in the blank. Decide which you are seeing before you change anything."
            },
            {
              "type": "table",
              "caption": "Causes of an uneven-looking bend",
              "columns": [
                "Cause",
                "What you see",
                "Normal?"
              ],
              "rows": [
                [
                  "Designed action",
                  "A fast rod bends mostly near the tip; a slow rod bends well into the butt",
                  "Yes; it is the blank’s taper"
                ],
                [
                  "Ferrule overlap",
                  "A slightly straighter section at the joint of a multi-piece rod",
                  "Usually; the overlap is two walls thick"
                ],
                [
                  "Wide guide spacing",
                  "The blank curves smoothly, but under load the line touches it, or turns sharply at one guide",
                  "No; a layout fault, fixed by moving or adding guides"
                ],
                [
                  "Damage",
                  "A sudden kink, flat or sharp angle at one point, new since the rod was last used",
                  "No; stop using the rod"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Designed action and ferrules",
          "blocks": [
            {
              "type": "p",
              "text": "A blank’s action describes where it bends. A fast-action blank is stiff in the butt and bends mainly in the tip third; a moderate or slow blank spreads the bend down the rod. Both look uneven next to each other, and both are correct for what they were designed to do. See power and action for the terms."
            },
            {
              "type": "p",
              "text": "Where two sections join, the overlap is stiffer than the blank either side, so a multi-piece rod may show a slightly straighter section at each joint. If the change is sharp, or the joint shows a gap or movement, check that the ferrule is fully seated and aligned; a ferrule that has backed out under load is a common cause of breakage, as Orvis and Scott both warn."
            }
          ]
        },
        {
          "heading": "Guide spacing",
          "blocks": [
            {
              "type": "p",
              "text": "Guides do not change how the blank bends, but they change how the line follows it. The line is always straight between two guides; what matters is whether it stays clear of the blank and turns evenly at each guide. Where a span is too long, the line can touch the blank or make one guide take a sharp turn, which can make the bend look flattened. Fuji’s procedure ends with this exact check: thread line through, bend the rod, and if the spacing looks unnatural or the line touches the blank, adjust the spacing and test again, adding a tip-section guide if needed."
            }
          ]
        },
        {
          "heading": "Telling them apart",
          "blocks": [
            {
              "type": "p",
              "text": "Before any cut, heat or load, inspect the blank unloaded. Look and feel along it for cracks, crushed or flattened spots, lifted fibres or a soft or crunching feel when it is flexed gently by hand. If you find any, or the damage runs further than you can see, stop and refer the blank to its maker or an experienced repairer rather than loading it to find out."
            },
            {
              "type": "steps",
              "items": [
                "Sight along the unloaded blank while turning it; look and feel for any mark, crack or soft spot, especially where the curve seemed to change.",
                "Fit the reel and thread a line from it through every guide and the tip-top, with just enough tension to show its path.",
                "Bend the blank as in the static check, with a separate loading line, and look at the blank and the guide line separately.",
                "If the blank curves smoothly but the line touches it, or turns sharply at one guide, the fault is guide spacing.",
                "If the blank itself changes curve at one point, note whether that point is a ferrule.",
                "Compare with a photograph of the rod under the same load when new, if you have one."
              ]
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            },
            {
              "type": "p",
              "text": "Fuji’s static check method is described in what static guide testing checks. Under the CTS warranty, for example, impact and overload damage are excluded, so record any knock or high load you know of when you send a blank for assessment."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Orvis: how not to break your fly rod"
            },
            {
              "type": "p",
              "text": "Scott Fly Rods: care and maintenance (via Flyfish Europe)"
            },
            {
              "type": "p",
              "text": "CTS Fishing: rod repairs and warranty support"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-does-thread-finish-crack-near-a-guide-foot",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why thread finish cracks near a guide foot",
      "seoTitle": "Why Rod Finish Cracks Near a Guide Foot | K-Labs Studio",
      "summary": "Usually the finish, not the blank: colour preserver on guide wraps, an unequal mix or a heavy coat over the foot end. See if the crack follows the foot.",
      "metaDescription": "Why rod wrap finish cracks at guide feet: colour preserver, poor mixing, heavy coats and moving feet, telling a coating crack from blank damage, and the repair.",
      "aliases": [
        "Why does thread finish crack near a guide foot?",
        "thread finish crack near a guide foot",
        "epoxy cracking at guide feet",
        "rod finish crazing",
        "finish cracked around guide"
      ],
      "tags": [
        "troubleshooting",
        "finishing",
        "guides"
      ],
      "source": "Flex Coat: rod wrapping finish tips (tips 5, 11, 13), measuring and mixing (colour preserver note). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-troubleshoot-an-uneven-guide-wrap-finish",
        "why-do-guides-crack-or-lose-inserts",
        "can-i-replace-a-damaged-guide-ring",
        "how-tight-should-rod-wrapping-thread-be"
      ],
      "sections": [
        {
          "heading": "Where the crack is tells you most",
          "blocks": [
            {
              "type": "p",
              "text": "The end of a guide foot is where a stiff piece of metal meets a blank that bends, so it is the first place a finish that is too hard, too thick or poorly bonded will show stress. Most cracks there stay in the coating. The exception to watch for is a crack that runs out of the finish and into the blank, which needs a repairer rather than a recoat."
            },
            {
              "type": "table",
              "caption": "Common causes of finish cracking at a guide foot",
              "columns": [
                "Cause",
                "What you see",
                "What to do"
              ],
              "rows": [
                [
                  "Colour preserver on the guide wraps",
                  "Crazing or lifting on several guides; finish looks like a shell over the thread",
                  "Rewrap without preserver on structural wraps (Flex Coat tip 5)"
                ],
                [
                  "Unequal parts or poor mixing",
                  "Several wraps from one batch crack, sometimes with yellowing",
                  "Remove and recoat with a measured, fully mixed batch"
                ],
                [
                  "Heavy coat over the foot end",
                  "A crack line following the end of the foot",
                  "Level and recoat thinly; avoid building a thick fillet there"
                ],
                [
                  "Foot moving under the wrap",
                  "Guide rocks or has shifted; crack runs across the wrap",
                  "Rewrap the guide"
                ],
                [
                  "Blank damage",
                  "Crack continues past the finish, or the blank feels soft or crunchy",
                  "Stop using the rod and have the blank assessed"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "What Flex Coat says",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat’s tips page names two causes of crazing and cracking around guide feet: colour preserver on the wraps that hold the guides, and unequal portions of Part A and Part B. It explains that the component that makes its finish flexible is in Part B, the hardener. Its measuring guide adds that it never uses colour preserver on guide wraps, because preserver stops the finish soaking into the thread, which it calls essential for a strong bond."
            },
            {
              "type": "p",
              "text": "The heavy-coat cause is K-Labs’ explanation rather than a manufacturer statement: a thick, stiff fillet at the end of the foot has to bend with the blank, and it is the thinnest, most flexible coat that copes best with that."
            }
          ]
        },
        {
          "heading": "Check before you repair",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Look at the crack under a strong side light and follow it with a magnifier. Note whether it stays within the finish or continues into the blank.",
                "Check the guide: press each foot gently and sight along the ring. A guide that rocks or is out of line has a wrap problem, not just a finish problem.",
                "Compare the neighbouring guides. The same fault on many wraps suggests the batch or colour preserver, and one wrap suggests that wrap, but the pattern is a clue, not proof: check your batch record and the guide itself before deciding.",
                "Note the finish and any preserver used, if you know them, before you remove anything."
              ]
            },
            {
              "type": "caution",
              "text": "If the crack runs into the blank, or the blank feels soft or makes a crunching sound when gently flexed by hand, stop using the rod. Do not load it to test it."
            }
          ]
        },
        {
          "heading": "Repairing a cracked guide wrap",
          "blocks": [
            {
              "type": "p",
              "text": "Cracked finish cannot be recoated successfully over a moving or poorly bonded wrap, so the usual repair is to remove the guide wrap and rewrap. Flex Coat’s advice is to shave or plane through the finish and thread, taking care not to damage the blank’s own finish; solvents will not remove cured finish. Cut along the foot with a sharp blade held at a low angle, towards the guide foot, and stop at the thread. Peel the remaining thread off rather than scraping down to the blank, because a cut in the blank weakens it."
            },
            {
              "type": "p",
              "text": "If you have not removed a guide wrap before, practise on a scrap blank first, or have a repairer do it. Rewrap the guide without colour preserver, then finish with a measured batch in thin coats. If the guide itself is damaged, see whether you can replace a damaged guide ring, and why guides crack or lose inserts."
            },
            {
              "type": "caution",
              "text": "Wear eye protection when cutting finish, and gloves if any of it is still soft. Cured finish chips can be sharp."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "diamond-cross-wrap-layout",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Planning a diamond wrap in Thread Design Studio",
      "seoTitle": "Diamond Wrap Layout: How to Plan and Mark One | K-Labs Studio",
      "summary": "Threads spiral up and back to cross on two lines of marks, with bands each side of every X. Plan the marks, then lay the bands pass by pass.",
      "metaDescription": "How a diamond cross wrap works, how to lay out the reference lines and crossing marks, how bands are built up, and how Thread Design Studio plans one for you.",
      "aliases": [
        "Diamond cross wrap layout",
        "how to do a diamond wrap",
        "diamond wrap rod",
        "cross wrap layout",
        "butt wrap diamond pattern"
      ],
      "tags": [
        "thread",
        "decorative wraps",
        "studio",
        "diamond wrap"
      ],
      "source": "Rod Builders glossary: cross wrap, diamond wrap, chevron (https://rodbuilding.org/glossary) | Mud Hole: CRB butt wrap alignment tool (https://mudhole.com/products/crb-butt-wrap-alignment-tool). Checked 27 Dec 2026. K-Labs Thread Design Studio method notes. Not bench tested.",
      "related": [
        "why-do-decorative-wraps-wander-off-alignment",
        "how-do-i-verify-a-printed-wrap-template-is-to-scale",
        "how-tight-should-rod-wrapping-thread-be",
        "why-do-thread-wraps-have-gaps"
      ],
      "sections": [
        {
          "heading": "What a diamond wrap is",
          "blocks": [
            {
              "type": "p",
              "text": "A cross wrap is made of threads that spiral along the blank in one direction and back in the other, crossing to form an X at each intersection. The Rod Builders glossary describes a diamond wrap as a cross wrap with threads added to each side of the pattern, so the X widens into boxes. A chevron adds every thread to the same side instead."
            }
          ]
        },
        {
          "heading": "Layout",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Two reference lines along the blank, exactly opposite each other: one at 0°, one at 180°. Wrapping a strip of tape once round the blank and halving it is a common way to find them.",
                "Crossing marks along each line at an even spacing. The marks on the second line sit halfway between those on the first.",
                "Each thread runs up the blank in a spiral that passes through every mark, turns at the end, and comes back the other way, crossing the first at the marks.",
                "An underwrap of plain thread first, if you want a solid background."
              ]
            },
            {
              "type": "p",
              "text": "Builders report spacings from about the blank’s diameter up to an X every inch; there is no single correct figure. Closer spacing makes smaller, steeper diamonds."
            },
            {
              "type": "p",
              "text": "A worked example: on a 12 mm section with a 12 mm spacing, the marks on line A sit at 0, 12, 24 and 36 mm from the start of the wrap, and those on line C at 6, 18 and 30 mm, halfway between. On a tapered section the diameter changes along the wrap, so one spacing gives slightly different diamonds at each end: measure the diameter at both ends, and keep the wrap short enough that the difference does not show, or plan it in sections."
            }
          ]
        },
        {
          "heading": "Building up the bands",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Lay the centre thread up and back through the marks.",
                "Add threads one pass at a time, each touching the last, alternately to each side of the centre, until the main band is as wide as you want.",
                "Add outline threads in a contrasting colour each side.",
                "Finish with plain bands at each end to lock the thread ends, then coat the whole wrap."
              ]
            },
            {
              "type": "p",
              "text": "Each colour can be one continuous thread, so the number of tie-ins and tie-offs stays small. Keep the tension even on every pass; uneven tension is a common reason crossings wander, covered in why decorative wraps drift off alignment."
            }
          ]
        },
        {
          "heading": "Planning one in Thread Design Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Thread Design Studio, in the Studio app’s Workshop, plans a diamond wrap from the measured diameter and your chosen spacing. It shows the rod preview, numbered workshop steps, an unrolled path diagram and a printable marking guide, all from the same thread plan. Its reference lines are labelled A (0°) and C (180°). The default spacing equal to the diameter, the band counts and the thread allowances are labelled experimental: the designs have not been bench tested, so wrap a sample on scrap before the rod."
            },
            {
              "type": "p",
              "text": "Check a printed marking guide is to scale before you mark the blank; see how to verify a printed wrap template is to scale. To try the Workshop without an account, open the demonstration."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Rod Builders glossary: cross wrap, diamond wrap, chevron"
            },
            {
              "type": "p",
              "text": "Mud Hole: CRB butt wrap alignment tool"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Thread Design Studio designs are not bench tested."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-avoid-bubbles-in-thread-finish",
      "category": "techniques",
      "status": "verified",
      "published": "2026-11-28",
      "updated": "2026-12-27",
      "title": "How to avoid bubbles in rod thread finish",
      "seoTitle": "How to Avoid Bubbles in Rod Thread Finish | K-Labs Studio",
      "summary": "Warm the finish, measure exactly, stir slowly, pour onto foil and work a thin first coat into the thread. Heat for stragglers only if your maker allows it.",
      "metaDescription": "Prevent bubbles in rod wrap finish: warm and measure accurately, mix slowly, pour onto foil and seal the wrap thinly. How to clear the few that remain.",
      "aliases": [
        "How do I avoid bubbles in thread finish?",
        "avoid bubbles in thread finish",
        "How to avoid bubbles in thread finish",
        "bubbles in rod epoxy",
        "how to get bubbles out of rod finish",
        "air bubbles rod wrap finish"
      ],
      "tags": [
        "adhesives",
        "finishing"
      ],
      "source": "Flex Coat: Measuring and Mixing (https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing); Rod Wrapping Finish Tips (https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips) | Mud Hole: How do I get rid of bubbles in my finish (https://help.mudhole.com/en-US/how-do-i-get-rid-of-bubbles-in-my-finish-114449); Heat on thread finish (https://mudhole.com/blogs/tips-tricks/heat-on-thread-finish-smart-tool-or-recipe-for-failure). Checked 27 Dec 2026. Heat wording follows spec §5.3 default pending Kevin’s position (K4a).",
      "related": [
        "how-do-i-troubleshoot-an-uneven-guide-wrap-finish",
        "why-does-thread-finish-turn-cloudy",
        "what-causes-thread-tunnels-beside-guide-feet",
        "how-much-epoxy-finish-should-i-use",
        "what-causes-finish-sagging-on-guide-wraps"
      ],
      "sections": [
        {
          "heading": "Where bubbles come from",
          "blocks": [
            {
              "type": "p",
              "text": "Bubbles are far easier to prevent than to remove. Nearly all of them start in one of two places, the mixing cup or the air trapped in the wrap, and both are controlled before the finish ever goes on the rod. Heat can clear the last few, but only within limits, and only where your finish maker allows it."
            },
            {
              "type": "p",
              "text": "There are two sources. The first is air stirred into the mix: Flex Coat warns against a frothy mixture, and says rapid mixing causes very small, milky bubbles. The second is air already in the wrap. Flex Coat describes the air pocket formed by the guide foot, the blank and the threads, and bubbles that surface at the base of guides. Mud Hole adds decorative wraps and thread tunnels as places where air hides and rises later."
            },
            {
              "type": "p",
              "text": "Cold finish is thick and holds bubbles. Flex Coat warms its bottles because the thinner, warmer finish releases the bubbles trapped during mixing."
            }
          ]
        },
        {
          "heading": "Mix without adding air",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Warm both bottles until they are no longer cool to the touch. Flex Coat aims for about 80 °F (27 °C) before measuring, and warns that above 100 °F (38 °C) the reaction runs too fast.",
                "Measure exactly. Flex Coat is mixed in equal parts; follow the ratio for your product. Flex Coat’s Measuring and Mixing guide measures no less than 2 cc of each part with syringes, or 5 cc with graduated cups (its tips page asks for at least 10 cc in a cup), and uses silicone-free syringes.",
                "Stir slowly and thoroughly with a smooth, round, non-porous stirrer until the mix is crystal clear. Do not use wooden sticks or paper cups.",
                "Pour the mix onto a plate covered with aluminium foil. Flex Coat says this releases bubbles and extends the pot life."
              ]
            }
          ]
        },
        {
          "heading": "Apply it so the air can escape",
          "blocks": [
            {
              "type": "p",
              "text": "Make the first coat thin and work it into the thread so it fills the gap under each guide foot. Flex Coat calls this the primer coat, and applies it so thinly that the thread texture still shows. It allows 6 to 8 hours before the next coat. Two coats usually finish the job; heavy surf and offshore rods may need a third."
            },
            {
              "type": "p",
              "text": "Brush as little as you can. Mud Hole suggests minimal brushing, or a spatula, to avoid working air in. Flex Coat sometimes thins its own primer coat with acetone, up to 1/15 of the mix, and then waits 24 hours before the next coat. That is specific to Flex Coat: do not thin another finish unless its maker says so, and if you thin with a solvent, do not use any flame or heat on that coat. Work in a room between about 18 and 32 °C (Flex Coat gives 65 to 90 °F), and keep the rod turning until the finish has set. For quantities, see how much epoxy finish to use."
            }
          ]
        },
        {
          "heading": "Clearing the few that remain",
          "blocks": [
            {
              "type": "p",
              "text": "Some bubbles rise after application, especially at guide feet. Start without heat. Keep the rod turning, and lift a bubble out with the tip of a clean brush or a fine needle while the finish is still fluid. Breathing gently across the wrap through a straw is a method some builders use; keep it brief so moisture does not reach the finish."
            },
            {
              "type": "p",
              "text": "Heat is a choice for the finish maker, not a default. Flex Coat’s tips allow popping bubbles with low heat, flashing the wrap gently without overheating it. Mud Hole’s help article describes holding an alcohol lamp or butane lighter flame a few inches below the wrap and rotating the rod as you move the flame, without letting the flame touch the finish."
            },
            {
              "type": "p",
              "text": "Mud Hole’s article on heat and thread finish sets the limits. One pass of a second or two is enough. The finish should never become hot to the touch, smoke, or suddenly turn very thin, and once it starts to thicken it is best left alone. It recommends avoiding standard Bic-style lighters, which can produce soot and smoke, and warns that the moving air from a heat gun can stir up dust. It calls propane torches probably the least forgiving option, something new builders need to work up to. Follow your own finish maker’s instructions on whether heat is permitted at all."
            },
            {
              "type": "caution",
              "text": "Keep solvent work and any heat or flame strictly separate: no flame, lighter or heat gun in the room while acetone, denatured alcohol or solvent-soaked rags are open, because the vapour is highly flammable. Prevention and mechanical methods come first; use heat only if your finish maker permits it, and follow that maker’s own method rather than one written for another product. Never let a flame touch the finish, and keep heat away from decals and cork. If you are unsure, skip the heat: a few small bubbles are better than a scorched or rippled coat."
            }
          ]
        },
        {
          "heading": "Bubbles that have already cured in",
          "blocks": [
            {
              "type": "p",
              "text": "Once the finish has cured, bubbles cannot be drawn out. Level the coat with a sharp blade or fine abrasive and apply a thin fresh coat; see troubleshooting uneven guide-wrap finish. Milky haze rather than distinct bubbles is a different fault; see why thread finish turns cloudy."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 9 of the complete guide: apply thread finish and let it cure."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "Mud Hole: removing bubbles from finish"
            },
            {
              "type": "p",
              "text": "Mud Hole: heat on thread finish"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Temperatures are converted from Flex Coat’s Fahrenheit figures."
            }
          ]
        }
      ]
    },
    {
      "id": "how-do-i-prevent-guide-feet-showing-through-thread-wraps",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why a guide foot shows through a thread wrap",
      "seoTitle": "Stop Guide Feet Showing Through Rod Wraps | K-Labs Studio",
      "summary": "Light or translucent thread goes see-through under finish. Use a darker or opaque thread, or colour preserver on non-structural wraps only.",
      "metaDescription": "How to stop guide feet showing through thread wraps: thread colour and opacity, colour preserver and its limits, what an underwrap can and cannot do.",
      "aliases": [
        "How do I prevent guide feet showing through thread wraps?",
        "guide feet showing through thread",
        "see-through thread wraps",
        "thread transparent after epoxy",
        "guide foot visible under wrap"
      ],
      "tags": [
        "thread",
        "wraps",
        "finishing"
      ],
      "source": "Fuji: EZ thread (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/11/2022_ez_01.pdf) | Flex Coat: measuring and mixing (https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing) | Mud Hole: epoxy finish mixing, applying and curing (https://help.mudhole.com/en-US/epoxy-finish-5014516). Checked 27 Dec 2026.",
      "related": [
        "why-do-thread-wraps-have-gaps",
        "what-causes-thread-tunnels-beside-guide-feet",
        "how-tight-should-rod-wrapping-thread-be",
        "why-does-thread-finish-crack-near-a-guide-foot"
      ],
      "sections": [
        {
          "heading": "See-through, or a real gap?",
          "blocks": [
            {
              "type": "p",
              "text": "Thread finish soaks into the thread and makes it partly transparent, especially light colours. A guide foot then shows as a silver outline under a continuous wrap. That is an appearance issue, not a fault. A line of bare metal, or turns standing up along the foot edge, is a wrapping fault; see why thread wraps have gaps."
            }
          ]
        },
        {
          "heading": "Ways to hide the foot",
          "blocks": [
            {
              "type": "table",
              "caption": "Options and their trade-offs",
              "columns": [
                "Option",
                "Effect",
                "Limits"
              ],
              "rows": [
                [
                  "Darker thread",
                  "Dark colours hide the foot best under finish",
                  "Changes the look of the rod"
                ],
                [
                  "Opaque thread",
                  "Stays solid under finish",
                  "Choose a thread sold as non-transparent"
                ],
                [
                  "Underwrap",
                  "Thread on the blank under the foot gives an even base colour around and beyond the foot",
                  "It sits under the foot, so it cannot hide the foot’s upper surface; adds height and a little weight"
                ],
                [
                  "Colour preserver",
                  "Seals the thread so finish does not darken or clear it",
                  "Flex Coat does not use it on guide wraps: it stops the finish soaking in"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Fuji sells its EZ thread in two types for this reason: a non-transparent type in black, red, blue, green and brown, and a transparent type in clear, red, blue, green and grey. Other thread makers offer similar choices, often described as no-colour-preserver (NCP) threads that keep their colour under finish."
            },
            {
              "type": "p",
              "text": "Mud Hole recommends colour preserver on some threads, metallic and NCP among them, to stop the finish changing their look; check the thread maker’s own advice for yours. Flex Coat, by contrast, does not use preserver on the wraps that hold guides, because the bond between finish and thread holds the guide. On structural guide wraps, choose a thread that looks right without preserver."
            }
          ]
        },
        {
          "heading": "Test on a sample first",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Tape a spare guide to a scrap of blank or dowel of a similar colour to the rod.",
                "Wrap it with the thread you plan to use, as you would on the rod.",
                "Coat it with the same finish, and let it cure.",
                "Look at it in daylight and under a lamp. If the foot shows more than you want, try a darker or opaque thread over the foot. An underwrap changes the colour behind translucent thread at the wrap edges, but only the thread over the foot can hide it."
              ]
            },
            {
              "type": "p",
              "text": "Thread tension and the shape of the wrap over the foot also matter; see how tight rod wrapping thread should be."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: EZ thread (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Mud Hole: epoxy finish mixing, applying and curing"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-troubleshoot-an-uneven-guide-wrap-finish",
      "category": "techniques",
      "status": "verified",
      "published": "2026-11-28",
      "updated": "2026-12-27",
      "title": "Fixing uneven wrap finish: sags, ridges, low spots, fisheyes",
      "seoTitle": "Uneven Rod Wrap Finish: Causes and Fixes | K-Labs Studio",
      "summary": "The shape is a clue: a football suggests too much finish, a ridge a thread end, a low spot too little, a fisheye contamination. Confirm, then level and recoat.",
      "metaDescription": "Sag, ridge, low spot, fisheye, tacky or cloudy finish on guide wraps: identify the fault by its shape, then fix it wet or after cure.",
      "aliases": [
        "How do I troubleshoot an uneven guide-wrap finish?",
        "troubleshoot an uneven guide-wrap finish",
        "How to troubleshoot an uneven guide-wrap finish",
        "how to fix lumpy rod finish",
        "rod wrap finish problems",
        "fix uneven epoxy on rod guides"
      ],
      "tags": [
        "adhesives",
        "finishing",
        "troubleshooting"
      ],
      "source": "Flex Coat: Measuring and Mixing (https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing); Rod Wrapping Finish Tips (https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips) | WEST SYSTEM: Epoxy Problem Solver (https://www.westsystem.com/instruction/epoxy-problem-solver-faq/) | Mud Hole: Heat on thread finish (https://mudhole.com/blogs/tips-tricks/heat-on-thread-finish-smart-tool-or-recipe-for-failure). Checked 27 Dec 2026. Diagram: K-Labs schematic.",
      "related": [
        "what-causes-finish-sagging-on-guide-wraps",
        "what-causes-fisheyes-in-rod-finish",
        "why-does-rod-finish-remain-tacky",
        "why-does-thread-finish-turn-cloudy",
        "why-does-thread-finish-crack-near-a-guide-foot",
        "how-do-i-avoid-bubbles-in-thread-finish",
        "how-much-epoxy-finish-should-i-use"
      ],
      "sections": [
        {
          "heading": "Identify the fault by its shape",
          "blocks": [
            {
              "type": "p",
              "text": "Two observations narrow almost any finish fault to a likely cause: the shape of the surface, and when the fault appeared. They are clues, not a diagnosis, so check the batch record and the wrap itself before you rework anything. Shape tells you whether you are dealing with too much finish, too little, something under the coat or something on the surface. Timing tells you whether to look at the mix, the application or the cure. Most cured faults can be levelled and recoated; a finish that never hardens is the exception, and needs the maker’s advice first."
            },
            {
              "type": "figure",
              "src": "/assets/knowledge/finish-fault-profiles.svg",
              "alt": "Five side profiles of a finished guide wrap: an even coat with feathered edges, a heavy football-shaped build-up, a ridge over a thread end, a thin low spot with thread texture showing, and a fisheye crater where finish has pulled back.",
              "caption": "Five common profiles, seen side-on through one wrap. Sight along the wrap under a single light to see which one you have.",
              "width": 720,
              "height": 430
            },
            {
              "type": "p",
              "text": "Look along the wrap against a single light source and turn the rod slowly. The reflection shows the profile clearly: a straight, unbroken highlight on a good coat, and a bend, bump or gap where there is a fault."
            }
          ]
        },
        {
          "heading": "Fault, cause and fix",
          "blocks": [
            {
              "type": "table",
              "caption": "Common finish faults. Follow your own finish maker’s instructions where they differ.",
              "columns": [
                "Fault",
                "Likely cause",
                "While still wet",
                "After cure"
              ],
              "rows": [
                [
                  "Football (heavy build-up)",
                  "Too much finish in one coat",
                  "Keep turning; lift excess with a clean brush",
                  "Level the bulge, then apply a thin coat"
                ],
                [
                  "Sag to one side",
                  "Too much finish, or rotation stopped before it set",
                  "Resume turning straight away",
                  "Level the heavy side, then recoat thinly"
                ],
                [
                  "Ridge or bump",
                  "Thread tag, cut end or stand-up fibre under the finish",
                  "Leave it; fix once cured",
                  "Slice off the projection, then recoat (Flex Coat)"
                ],
                [
                  "Low spot, thread texture showing",
                  "Too little finish; thread absorbed it",
                  "Apply the next coat as planned",
                  "Recoat thinly once the last coat can be recoated"
                ],
                [
                  "Fisheye or crater",
                  "Silicone or other contamination",
                  "Little to gain; fix once cured",
                  "Clean first, then abrade lightly, clean again and recoat with clean tools"
                ],
                [
                  "Tacky or soft",
                  "Wrong ratio or poor mixing; too cold",
                  "Warm the room and allow extra time",
                  "See “A finish that will not harden” below"
                ],
                [
                  "Cloudy or milky on the rod",
                  "Fine bubbles from fast mixing; moisture or humidity. Cloudiness in the cup while mixing is normal until it clears",
                  "Nothing useful; let it cure",
                  "Recoat if it is surface haze; see cloudy finish"
                ],
                [
                  "Cracks at guide feet",
                  "Colour preserver on guide wraps; unequal parts",
                  "Not visible yet",
                  "Remove and rewrap the affected wrap"
                ],
                [
                  "Yellowing",
                  "Lacquer-based colour preserver; poor mixing or unequal parts",
                  "Not visible yet",
                  "Cosmetic; change the process next time"
                ],
                [
                  "Waves after reheating",
                  "Heat applied to finish that had started to set",
                  "Stop heating once it thickens",
                  "Level and recoat"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "The causes come from Flex Coat’s rod wrapping finish tips and WEST SYSTEM’s epoxy problem solver, with the football, sag and reheating faults from Mud Hole’s article on heat and thread finish. WEST SYSTEM writes about epoxy generally, not rod finish, so treat its advice as background."
            }
          ]
        },
        {
          "heading": "Narrow it down: one wrap or every wrap?",
          "blocks": [
            {
              "type": "p",
              "text": "A fault on one wrap points to that wrap: a thread end, a guide-foot gap, a fingerprint or a heavy load of finish in one place. The same fault on every wrap from one batch points to the batch: the ratio, the mixing, the temperature, or contaminated cups and stirrers."
            },
            {
              "type": "p",
              "text": "Timing narrows it further. Froth or milkiness in the cup is a mixing problem. A sag that forms while the rod turns means too much finish or rotation that stopped early. Cracks or yellowing that appear weeks later point to colour preserver, ratio or flexing at the guide foot. See why finish cracks near a guide foot."
            }
          ]
        },
        {
          "heading": "A finish that will not harden",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat attributes an uncured, sticky finish to unequal measuring and incomplete mixing, and advises recoating with a batch that is measured and mixed carefully. WEST SYSTEM adds that low temperature slows the cure, so allow extra time in cool weather before you judge it. It also advises against applying more epoxy over epoxy that is not curing."
            },
            {
              "type": "p",
              "text": "If the finish is still soft after the full cure time at a reasonable room temperature, ask your finish maker before coating over it. Flex Coat says its finish works best between 65 and 90 °F (about 18–32 °C). See why rod finish stays tacky."
            }
          ]
        },
        {
          "heading": "Reworking a cured finish",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Let the finish cure fully. Soft finish tears instead of cutting cleanly.",
                "Level high spots and projections with a sharp blade, taking thin cuts so you do not reach the thread, or with fine abrasive.",
                "Clean away the dust with a lint-free cloth. Avoid cloths treated with fabric softener, which can leave silicone.",
                "Apply a thin coat and keep the rod turning until it has set.",
                "To remove a finish completely, cut or shave through it. Flex Coat notes that solvents will not remove cured finish."
              ]
            },
            {
              "type": "p",
              "text": "Allow the recoat interval your finish needs. Flex Coat allows 24 hours after a primer coat thinned with acetone, and 6 to 8 hours after an unthinned one."
            }
          ]
        },
        {
          "heading": "Prevent the next one",
          "blocks": [
            {
              "type": "p",
              "text": "Most finish faults start earlier in the job. Even thread tension and closed gaps make an even surface possible. Thin first coats soak in and seal the thread. A measured quantity of finish for each wrap avoids sags. See how much epoxy finish to use, how to avoid bubbles in thread finish, and what causes fisheyes for the details."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "WEST SYSTEM: epoxy problem solver"
            },
            {
              "type": "p",
              "text": "Mud Hole: heat on thread finish"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The diagram is a K-Labs schematic."
            }
          ]
        }
      ]
    },
    {
      "id": "how-long-should-i-wait-before-using-a-newly-finished-rod",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How long to wait before fishing a newly finished rod",
      "seoTitle": "How Long Before Fishing a New Rod Finish? | K-Labs Studio",
      "summary": "Your finish’s label decides. ProKöte and Mud Hole give a full 24 hours for most two-part rod finishes; handle epoxy and tip-top adhesive have their own times.",
      "metaDescription": "How long a newly finished rod needs before fishing: published cure times for rod finish, handle epoxy and tip-top adhesive, and how temperature changes them.",
      "aliases": [
        "How long should I wait before using a newly finished rod?",
        "rod finish cure time",
        "how long does rod epoxy take to cure",
        "when can I fish my new rod",
        "thread finish cure time"
      ],
      "tags": [
        "finishing",
        "adhesives",
        "curing"
      ],
      "source": "ProKöte and ProKöte High Build instructions (PDF) | Mud Hole: epoxy finish | Flex Coat: measuring and mixing, tips 17, rod builders epoxy glue, tip top adhesive | WEST SYSTEM: epoxy problem solver. Checked 27 Dec 2026.",
      "related": [
        "why-does-rod-finish-remain-tacky",
        "what-is-the-difference-between-rod-building-epoxy-adhesive-and-thread-finish",
        "how-much-epoxy-finish-should-i-use",
        "how-do-i-avoid-bubbles-in-thread-finish"
      ],
      "sections": [
        {
          "heading": "Four stages, not one",
          "blocks": [
            {
              "type": "p",
              "text": "A finished rod is ready when the slowest-curing product on it is ready, and each product passes through stages that are easy to confuse. Working time is how long you can apply it. Gel is when it stops flowing, so the rod can stop turning. The recoat window is when another coat can go on. Full cure is when it can take service. Only the last one tells you when to fish."
            }
          ]
        },
        {
          "heading": "Published times for named products",
          "blocks": [
            {
              "type": "table",
              "caption": "Times from each maker’s published instructions. Check your own product’s label, which controls.",
              "columns": [
                "Product",
                "Stage",
                "Published figure"
              ],
              "rows": [
                [
                  "ProKöte thread finish",
                  "Gel / full cure",
                  "Gels in 4–6 hours; fully cured and ready for use after a full 24 hours"
                ],
                [
                  "ProKöte High Build",
                  "Gel / full cure",
                  "Gels in 2–4 hours; fully cured after a full 24 hours"
                ],
                [
                  "ProKöte, either formula",
                  "Second coat",
                  "After 24 hours, and not more than 5 days after the first"
                ],
                [
                  "Flex Coat rod finish",
                  "Recoat",
                  "24 hours after an acetone-thinned primer coat; 6–8 hours after an unthinned coat"
                ],
                [
                  "Two-part finishes generally (Mud Hole)",
                  "Ready to fish",
                  "Most need a full 24 hours"
                ],
                [
                  "Flex Coat rod builders epoxy glue",
                  "Handle and seat bonding",
                  "Pot life 20 minutes; full strength in 2 hours"
                ],
                [
                  "Flex Coat tip top adhesive",
                  "Tip-top",
                  "A thermal (hot-melt) adhesive; no wait time is published"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Flex Coat’s pages give recoat times but not a time to fishing, so check its label. For a hot-melt tip-top adhesive, let the tip-top and tube cool fully to room temperature before you load the tip."
            }
          ]
        },
        {
          "heading": "Temperature changes every figure",
          "blocks": [
            {
              "type": "p",
              "text": "Published times assume a reasonable workshop temperature. ProKöte gives 70–80 °F (about 21–27 °C) as its best application range and says gel time depends on the ambient temperature. Flex Coat says its finish works best between 65 and 90 °F (about 18–32 °C). WEST SYSTEM notes, for epoxy in general, that low temperature slows the cure. In a cold garage, allow longer than the label’s figure, or warm the curing space."
            }
          ]
        },
        {
          "heading": "Counting from the right coat",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Count from the last coat applied, not the first.",
                "If the handle was bonded after the guides were finished, the handle epoxy may be the limiting time.",
                "Check the leftover finish on the foil as well as the wraps, as ProKöte and Mud Hole both suggest. If the sample is still soft or marks with a fingernail, the wraps are too. A hard sample is a good sign but not proof that every wrap has cured, so check the wraps themselves before fishing."
              ]
            },
            {
              "type": "p",
              "text": "A finish that is still tacky well past its published cure time is a mixing or temperature problem, not a matter of waiting longer; see why rod finish stays tacky. For how glue and finish differ in use, see the difference between rod-building epoxy adhesive and thread finish."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "ProKöte instructions (PDF)"
            },
            {
              "type": "p",
              "text": "ProKöte High Build instructions (PDF)"
            },
            {
              "type": "p",
              "text": "Mud Hole: epoxy finish mixing, applying and curing"
            },
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod builders epoxy glue"
            },
            {
              "type": "p",
              "text": "Flex Coat: tip top adhesive"
            },
            {
              "type": "p",
              "text": "WEST SYSTEM: epoxy problem solver"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Products named are examples, not endorsements."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-much-epoxy-finish-should-i-use",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How much rod wrap finish to mix",
      "seoTitle": "How Much Epoxy Finish to Mix for Rod Wraps | K-Labs Studio",
      "summary": "Mix the smallest batch you can measure accurately, not the smallest the wraps need: for Flex Coat, at least 2 cc of each part by syringe or 5 cc by cup.",
      "metaDescription": "How much rod wrap finish to mix: the smallest batch your measuring method allows, a sourced estimate per rod, and why leftover finish beats a soft coat.",
      "aliases": [
        "How much epoxy finish should I use?",
        "how much rod finish per rod",
        "how much flex coat do I need",
        "minimum epoxy batch size",
        "rod wrap epoxy quantity"
      ],
      "tags": [
        "finishing",
        "adhesives",
        "measuring"
      ],
      "source": "Flex Coat: measuring and mixing, rod wrapping finish tips, rod wrapping finish kit description | ProKöte instructions (PDF). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-avoid-bubbles-in-thread-finish",
        "what-causes-finish-sagging-on-guide-wraps",
        "why-does-rod-finish-remain-tacky",
        "how-long-should-i-wait-before-using-a-newly-finished-rod"
      ],
      "sections": [
        {
          "heading": "Why the measuring method sets the batch",
          "blocks": [
            {
              "type": "p",
              "text": "A rod needs only a few cubic centimetres of finish, but a two-part finish only cures properly at its stated ratio. For Flex Coat and ProKöte that is equal parts by volume; other finishes can differ, so read the label. A small error in a tiny batch is a large error in the ratio, and an unequal mix can leave the finish sticky or soft. Flex Coat also notes that the flexible component of its finish is in the hardener, so a short measure of Part B gives a harder, more brittle coat. Mixing a little more than you need, and throwing the rest away, costs less than recoating a rod."
            }
          ]
        },
        {
          "heading": "Minimum batches published by finish makers",
          "blocks": [
            {
              "type": "table",
              "caption": "Smallest measurable batch, from each maker’s own instructions. Check your product’s label.",
              "columns": [
                "Finish",
                "Syringes",
                "Graduated cups"
              ],
              "rows": [
                [
                  "Flex Coat",
                  "Never less than 2 cc of each part; 3 cc of each (a 6 cc mix) for small batches",
                  "Never less than 5 cc of each part; 7½ cc of each for larger batches"
                ],
                [
                  "Flex Coat (tips page)",
                  "Flex Coat syringes, which contain no silicone",
                  "At least 10 cc of each part"
                ],
                [
                  "ProKöte",
                  "At least 3 ml from each syringe",
                  "Not stated"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Flex Coat’s two pages differ on the cup minimum, 5 cc on its measuring and mixing guide and 10 cc on its tips page. If you measure by cup, the larger figure is the safer choice. Measure Part B first in a cup, as Flex Coat does, because the hardener is thinner and levels quickly."
            }
          ]
        },
        {
          "heading": "How much a rod uses",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat sells a 24 cc loaded syringe kit as enough to finish four average rods, which is roughly 6 cc of mixed finish for each rod by its own estimate. Treat that as a buying guide. A surf rod with long double-foot wraps and a third coat uses more; a light spinning rod with short single-foot wraps uses less."
            },
            {
              "type": "p",
              "text": "Illustrative example, not a measured K-Labs build: a 2.1 m spinning rod with eight guide wraps, a tip-top wrap and a hook keeper is about ten small wraps. Two coats from 6 cc batches (3 cc of each part, Flex Coat’s small-batch syringe measure) gives 12 cc mixed, more than the wraps need. The surplus is the price of an accurate ratio."
            },
            {
              "type": "p",
              "text": "To find your own figure, note the batch size and how many wraps it covered on each rod, and how much was left on the foil. After two or three rods you will know how many wraps a 6 cc mix covers on your usual builds."
            }
          ]
        },
        {
          "heading": "Mix per coat, not per rod",
          "blocks": [
            {
              "type": "p",
              "text": "Mix a fresh batch for each coat rather than one large batch for the whole job. Working time is limited: ProKöte gives about 30 to 45 minutes at 70–80 °F (about 21–27 °C), and its High Build about 20 to 30 minutes. Pouring the mix onto aluminium foil, as Flex Coat and ProKöte both suggest, extends the usable time and releases bubbles."
            },
            {
              "type": "p",
              "text": "If you are finishing several rods, a larger batch measured by cup is more accurate than several small syringe batches, and Flex Coat’s cup measure of 7½ cc of each part is aimed at that."
            }
          ]
        },
        {
          "heading": "Mixed quantity is not coat thickness",
          "blocks": [
            {
              "type": "p",
              "text": "How much you mix and how thick the finish ends up are separate decisions. A heavy coat comes from loading too much on each wrap, not from mixing a large batch. For a lighter build, Flex Coat suggests a stiff brush to spread the finish thinly, or its Lite Build formula. Its acetone-thinned primer coat, a Flex Coat-specific method, is limited to 1/15 of the mix volume; do not thin another product unless its maker says so. See what causes finish sagging on guide wraps if a coat runs heavy."
            }
          ]
        },
        {
          "heading": "Record the batch",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Finish, formula and batch number",
                "Measuring method and amount of each part",
                "Number of wraps coated, and the coat number",
                "Room temperature and the time mixed",
                "What was left over"
              ]
            },
            {
              "type": "p",
              "text": "The batch record in the thread finish chapter of the complete guide has space for each of these."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish"
            },
            {
              "type": "p",
              "text": "ProKöte instructions (PDF)"
            },
            {
              "type": "p",
              "text": "ProKöte High Build instructions (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Products named are examples, not endorsements."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-tight-should-rod-wrapping-thread-be",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How tight should rod wrapping thread be?",
      "seoTitle": "How Tight Should Rod Wrapping Thread Be? | K-Labs Studio",
      "summary": "Firm enough that each turn stays where you lay it and the guide holds its line; not so tight that the thread frays, breaks or drags the foot out of line.",
      "metaDescription": "Rod wrapping thread tension by its results: signs of too loose and too tight, how thread type and size change the feel, and a one-change test on scrap.",
      "aliases": [
        "How tight should rod-wrapping thread be?",
        "rod wrapping thread tension",
        "thread tension for guide wraps",
        "how much tension when wrapping guides",
        "wrapping thread too tight"
      ],
      "tags": [
        "thread",
        "wraps",
        "tension"
      ],
      "source": "K-Labs complete guide, ch. 8 (guide preparation and wrapping) | Fuji: EZ thread sheet (PDF) | Flex Coat: measuring and mixing. Checked 27 Dec 2026.",
      "related": [
        "why-do-thread-wraps-have-gaps",
        "what-causes-thread-tunnels-beside-guide-feet",
        "how-do-i-prevent-guide-feet-showing-through-thread-wraps",
        "how-to-practise-wrapping-a-rod-guide"
      ],
      "sections": [
        {
          "heading": "Judge tension by what the thread does",
          "blocks": [
            {
              "type": "p",
              "text": "There is no single tension number that suits every thread, wrapper and guide, because thread type, thread size and the tensioner all change the feel. What you can judge reliably is the result on the rod: whether each turn stays put, whether the guide holds its line, and whether the thread keeps its shape."
            },
            {
              "type": "table",
              "caption": "Reading tension from the wrap",
              "columns": [
                "Sign",
                "Too loose",
                "Too tight"
              ],
              "rows": [
                [
                  "Turns on the foot ramp",
                  "Slide back down the ramp or open gaps",
                  "Climb cleanly, but the thread looks crushed or frayed"
                ],
                [
                  "Guide position",
                  "Foot shifts or rocks with a light touch",
                  "Foot is pulled out of line as the wrap tightens"
                ],
                [
                  "Burnishing",
                  "Turns move apart again after you close them",
                  "Turns will not move at all, even with a burnisher"
                ],
                [
                  "Thread",
                  "Loose loops and uneven spacing",
                  "Breaks, or flattens so much the colour thins"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "A correctly tensioned wrap still lets you nudge the guide into line by hand while the thread is dry. The complete guide’s wrapping chapter says to back out and redo the wrap if alignment takes force, or if the foot moves on its own after you have aligned it."
            }
          ]
        },
        {
          "heading": "How thread type and size change the feel",
          "blocks": [
            {
              "type": "p",
              "text": "Conventional rod thread slips easily on the blank and the guide, so it has to be wound up the foot with each turn tight against the last. Fuji’s EZ thread is made differently: Fuji says it flattens into a thin band under tension and resists slipping on the blank and guide, so turns can be laid over each other to fill gaps. A flat, band-like look is normal for EZ thread and does not by itself mean the tension is too high."
            },
            {
              "type": "p",
              "text": "Thread size changes the feel too. Size D is a heavier thread than size A, so the same tensioner setting will not feel or look the same with both. Choose the size the guide and the look of the rod call for, then set the tension for that thread."
            },
            {
              "type": "p",
              "text": "Whether a thread needs colour preserver depends on the thread and the wrap. Mud Hole suggests preserver for metallic and NCP (no colour preserver) threads to keep their look; check the thread maker’s own advice. Flex Coat does not use colour preserver on the wraps that hold guides because it stops the finish soaking into the thread. If you want a particular colour on guide wraps, choose a thread that keeps its colour under finish rather than sealing structural wraps with preserver."
            }
          ]
        },
        {
          "heading": "A one-change test on scrap",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Tape a spare guide of the same model to a scrap blank or a length of dowel of a similar diameter.",
                "Thread the wrapper exactly as you will on the rod, set the tensioner to a starting point and note the setting.",
                "Wrap one foot and check the tag end is trapped, the turns climb the ramp without sliding back, and the guide can be nudged into line by hand but stays there.",
                "Change one thing only, either the tension setting or the thread, and wrap the other foot.",
                "Compare the two feet in good light and keep the better setting written on the spool or in your build notes."
              ]
            },
            {
              "type": "p",
              "text": "Re-test whenever you change thread brand, thread size or wrapper. The complete guide’s wrapping chapter covers the full sequence, and how to practise wrapping a rod guide gives drills for the hand movements."
            }
          ]
        },
        {
          "heading": "Faults tension causes, and where they are covered",
          "blocks": [
            {
              "type": "p",
              "text": "Gaps between turns usually point to uneven tension or the thread being laid at an angle; see why thread wraps have gaps. Open channels beside a foot are covered in what causes thread tunnels beside guide feet, and visible foot outlines in how to prevent guide feet showing through thread wraps."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: EZ thread (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Mud Hole: epoxy finish mixing, applying and curing"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-causes-finish-sagging-on-guide-wraps",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why thread finish sags on a rod wrap",
      "seoTitle": "Why Rod Wrap Finish Sags and How to Stop It | K-Labs Studio",
      "summary": "Too much finish on the wrap, or rotation stopped before it gelled. Gravity pulls a heavy coat to the low side. Load less, keep turning, and level a cured sag.",
      "metaDescription": "Why epoxy finish sags or forms a football on guide wraps: too much finish, stopped rotation, heat and thinning, how to rescue a wet sag and fix a cured one.",
      "aliases": [
        "What causes finish sagging on guide wraps?",
        "rod finish sagging",
        "epoxy football on guide wrap",
        "finish runs to one side",
        "rod dryer stopped finish sag"
      ],
      "tags": [
        "finishing",
        "troubleshooting"
      ],
      "source": "Flex Coat: rod wrapping finish tips (https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips) | Flex Coat: measuring and mixing (https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing) | ProKöte instructions (PDF) (https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE.pdf) | Mud Hole: heat on thread finish (https://mudhole.com/blogs/tips-tricks/heat-on-thread-finish-smart-tool-or-recipe-for-failure). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-troubleshoot-an-uneven-guide-wrap-finish",
        "how-much-epoxy-finish-should-i-use",
        "how-do-i-avoid-bubbles-in-thread-finish",
        "why-does-rod-finish-remain-tacky"
      ],
      "sections": [
        {
          "heading": "Why finish sags",
          "blocks": [
            {
              "type": "p",
              "text": "Rod finish stays fluid for a while after it goes on, for hours with slow-gelling formulas, and gravity pulls it towards the lowest point of the wrap. Turning the rod keeps moving the low point, so the finish stays even until it gels. A sag forms when there is more finish on the wrap than its surface tension can hold, or when the rod stops turning before the finish has set. ProKöte, for example, gives a gel time of 4 to 6 hours at room temperature, and the rod has to keep turning for all of it."
            },
            {
              "type": "table",
              "caption": "Causes of sagging",
              "columns": [
                "Cause",
                "What it looks like",
                "Prevention"
              ],
              "rows": [
                [
                  "Too much finish in one coat",
                  "A football: thick in the middle, thin at the ends",
                  "Two thin coats instead of one heavy one"
                ],
                [
                  "Rotation stopped early",
                  "A drip or bulge on one side",
                  "Keep turning until the finish has gelled"
                ],
                [
                  "Finish thinned or warmed",
                  "Runs faster and further than usual",
                  "Thin only within the maker’s limits; avoid heat that thins a heavy coat"
                ],
                [
                  "Long or tall wraps",
                  "Sag over the guide foot or a long underwrap",
                  "Use a light build; consider a thinner formula"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Rescuing a wet sag",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "If the rod has stopped turning, restart it at once. A sag that has not yet gelled often levels out again.",
                "Lift surplus finish from the heavy side with a clean, dry brush, wiping the brush on a paper towel each time.",
                "Keep the rod turning until the finish has gelled, checking every few minutes at first."
              ]
            },
            {
              "type": "p",
              "text": "Mud Hole notes that heat applied to finish that has started to set can leave waves, so do not try to level a thickening sag with heat."
            }
          ]
        },
        {
          "heading": "Fixing a cured sag",
          "blocks": [
            {
              "type": "p",
              "text": "Once the finish has fully cured, level the high side with a sharp blade in thin cuts, or with fine abrasive, without reaching the thread. Clean off the dust, then apply a thin coat and keep the rod turning until it has set. Flex Coat notes that solvents will not remove cured finish. The finish fault page compares sags with ridges, low spots and fisheyes, with a diagram of each profile."
            }
          ]
        },
        {
          "heading": "Prevent the next one",
          "blocks": [
            {
              "type": "p",
              "text": "Measure the finish for the number of wraps rather than loading each wrap until it looks full. Flex Coat suggests a stiff brush to spread finish thinly, or its Lite Build formula for a thinner coat. See how much rod wrap finish to mix."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "ProKöte instructions (PDF)"
            },
            {
              "type": "p",
              "text": "Mud Hole: heat on thread finish"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-causes-fisheyes-in-rod-finish",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What causes fisheyes in rod wrap finish",
      "seoTitle": "Fisheyes in Rod Finish: Causes and Fixes | K-Labs Studio",
      "summary": "Contamination, most often silicone, makes wet finish pull away from a spot. Prevent it with clean tools and hands; fix it by cleaning, abrading and recoating.",
      "metaDescription": "What causes fisheyes and craters in epoxy rod finish: silicone from syringes, line, sprays and cloths, how to prevent it, and how to repair an affected coat.",
      "aliases": [
        "What causes fisheyes in rod finish?",
        "fisheyes in epoxy finish",
        "rod finish separating from wraps",
        "craters in rod finish",
        "silicone contamination rod finish"
      ],
      "tags": [
        "finishing",
        "troubleshooting"
      ],
      "source": "Flex Coat: rod wrapping finish tips (https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips) | WEST SYSTEM: epoxy problem solver (https://www.westsystem.com/instruction/epoxy-problem-solver-faq/) | WEST SYSTEM: surface preparation (https://www.westsystem.com/instruction/epoxy-basics/surface-preparation/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-troubleshoot-an-uneven-guide-wrap-finish",
        "how-do-i-avoid-bubbles-in-thread-finish",
        "why-does-thread-finish-turn-cloudy",
        "how-should-i-organise-a-rod-building-bench"
      ],
      "sections": [
        {
          "heading": "What a fisheye is",
          "blocks": [
            {
              "type": "p",
              "text": "A fisheye is a small crater where wet finish has pulled back from a spot on the wrap or blank, leaving it thinly covered or bare. It happens because the finish cannot wet a contaminated surface. A bubble that bursts can leave a similar round mark, but a fisheye forms as the finish draws away, often with a raised rim."
            }
          ]
        },
        {
          "heading": "Where the contamination comes from",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat names silicone as the usual culprit: any source, such as medical syringes from a pharmacy or silicone on monofilament line, can make finish fisheye or separate from the blank and wraps. WEST SYSTEM adds fingerprints, exhaust fumes and cloths treated with fabric softener."
            },
            {
              "type": "list",
              "items": [
                "Syringes, cups or stirrers not made for epoxy finish",
                "Line dressing, reel oil or lubricant sprays used near the bench",
                "Fabric softener on rags or work clothes",
                "Hand cream and fingerprints on the wraps",
                "Silicone-based sprays used anywhere in the workshop"
              ]
            }
          ]
        },
        {
          "heading": "Preventing fisheyes",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Keep silicone sprays, lubricants and line dressings away from the finishing area.",
                "Use syringes, cups and stirrers sold for rod finish; Flex Coat says its syringes contain no silicone.",
                "Wear clean nitrile gloves, or wash your hands, before touching wraps that will be coated.",
                "Wipe the blank and wraps only with the cleaner your finish maker recommends, and let it evaporate fully.",
                "Use clean, lint-free cloths that have never been washed with fabric softener."
              ]
            }
          ]
        },
        {
          "heading": "Repairing an affected coat",
          "blocks": [
            {
              "type": "p",
              "text": "Adding more wet finish over a fisheye usually pulls away in the same place. Let the coat cure fully. Clean it first as your finish maker recommends, so abrasion does not drive the contamination into the surface, then lightly abrade the wrap so the next coat has something to key into, clean off the dust, and recoat thinly with fresh tools. Track down the source before you do, or the next coat will fisheye too. Other faults are compared in the uneven wrap finish troubleshooting page, and bench layout in how to organise a rod-building bench."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 9 of the complete guide: apply thread finish and let it cure."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "WEST SYSTEM: epoxy problem solver"
            },
            {
              "type": "p",
              "text": "WEST SYSTEM: surface preparation"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. WEST SYSTEM writes about epoxy generally, not rod finish; treat it as background."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-causes-thread-tunnels-beside-guide-feet",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Thread tunnels beside guide feet: causes and prevention",
      "seoTitle": "Thread Tunnels at Guide Feet: Causes and Fixes | K-Labs Studio",
      "summary": "Turns that bridge the step from foot to blank leave an air channel. Prevent it with a smooth foot ramp, filed only where allowed, close turns and a thin coat.",
      "metaDescription": "What causes thread tunnels beside rod guide feet, how a normal channel differs from bridging, how to prevent them, and when a wrap needs redoing.",
      "aliases": [
        "What causes thread tunnels beside guide feet?",
        "thread tunnel guide foot",
        "air pocket beside guide foot",
        "thread bridging guide foot",
        "gap under thread at guide foot"
      ],
      "tags": [
        "thread",
        "wraps",
        "guides"
      ],
      "source": "Flex Coat: measuring and mixing (primer coat and the foot air pocket) | Fuji: EZ thread sheet (PDF) | K-Labs complete guide, ch. 8 and ch. 9. Checked 27 Dec 2026.",
      "related": [
        "how-do-i-prevent-guide-feet-showing-through-thread-wraps",
        "how-tight-should-rod-wrapping-thread-be",
        "why-do-thread-wraps-have-gaps",
        "how-do-i-avoid-bubbles-in-thread-finish"
      ],
      "sections": [
        {
          "heading": "What a tunnel is",
          "blocks": [
            {
              "type": "p",
              "text": "Every guide foot leaves a small space beside it, where the thread runs from the top of the foot down to the blank. That space is normal. It becomes a fault when the thread bridges it as a hollow tunnel along the side of the foot and the finish never fills it. The trapped air later shows as a silvery line beside the foot, or works out as bubbles."
            },
            {
              "type": "p",
              "text": "Flex Coat describes this space as the air pocket formed by the guide foot, the rod blank and the threads, and its primer coat is designed to soak through the thread and fill it."
            }
          ]
        },
        {
          "heading": "A normal channel or a tunnel?",
          "blocks": [
            {
              "type": "table",
              "caption": "Telling them apart",
              "columns": [
                "Check",
                "Normal channel",
                "Tunnel"
              ],
              "rows": [
                [
                  "Dry wrap, side view",
                  "Turns follow the foot down to the blank",
                  "Turns stand off the blank along the foot side"
                ],
                [
                  "After the first coat",
                  "Finish soaks in; thread darkens evenly",
                  "A pale or silver line stays beside the foot"
                ],
                [
                  "Pressing gently with a burnisher",
                  "Turns stay in contact",
                  "Turns flex inwards over a hollow"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Preventing tunnels",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Prepare the foot before wrapping. First check whether the guide maker allows filing: many frames are coated, and filing removes the coating. Where it is allowed, the complete guide’s wrapping chapter files a steep toe into a smooth ramp and breaks the sharp corners, so the thread can climb rather than jump.",
                "Keep each turn tight against the last as it climbs the foot. Turns that are laid at an angle or left loose are the ones that bridge.",
                "Burnish the turns over the foot edge while the wrap is dry, without gouging the blank.",
                "Apply a thin first coat and work it into the narrow channels beside each foot with the brush tip, giving the displaced air somewhere to escape."
              ]
            },
            {
              "type": "p",
              "text": "Thread choice helps. Fuji says its EZ thread resists slipping and can be laid over itself to fill gaps, including at the step at the foot tip, which is where conventional thread is most likely to leave one."
            }
          ]
        },
        {
          "heading": "When to rewrap",
          "blocks": [
            {
              "type": "p",
              "text": "A thin first coat will fill a normal channel. It will not reliably fill a tunnel that runs the length of the foot, and piling on finish to fill it adds weight and risks a sag. The complete guide’s finishing chapter treats an open gap from a badly wrapped foot as a reason to rewrap rather than fill. Rewrap if the gap runs along the foot, if the turns move when pressed, or if the guide is not held firmly."
            },
            {
              "type": "p",
              "text": "For the full wrapping sequence, see the complete guide’s wrapping chapter; for gaps between turns, see why thread wraps have gaps, and how to avoid bubbles in thread finish."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Fuji: EZ thread (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-do-thread-wraps-have-gaps",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why fishing rod thread wraps develop gaps",
      "seoTitle": "Gaps in Rod Thread Wraps: Causes and Fixes | K-Labs Studio",
      "summary": "Uneven tension, thread laid at an angle, or turns jumping the step at a guide foot. Fix them before finishing: back up and relay, or burnish the turns closed.",
      "metaDescription": "Why gaps appear between turns in rod guide wraps, how to close them before finish goes on, and how thread type, tension and foot preparation prevent them.",
      "aliases": [
        "Why do thread wraps have gaps?",
        "gaps in thread wraps",
        "rod wrap gaps between threads",
        "how to close gaps in guide wraps",
        "thread wrap spacing uneven"
      ],
      "tags": [
        "thread",
        "wraps",
        "troubleshooting"
      ],
      "source": "Fuji: EZ thread (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/11/2022_ez_01.pdf) | Flex Coat: measuring and mixing (https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing). Checked 27 Dec 2026. K-Labs complete guide, ch. 8.",
      "related": [
        "how-tight-should-rod-wrapping-thread-be",
        "what-causes-thread-tunnels-beside-guide-feet",
        "how-do-i-prevent-guide-feet-showing-through-thread-wraps",
        "how-to-practise-wrapping-a-rod-guide"
      ],
      "sections": [
        {
          "heading": "Find the gap before you finish",
          "blocks": [
            {
              "type": "p",
              "text": "A gap that goes under finish stays there for good, and finish will not fill it neatly. Every gap is easiest to fix while the thread is dry, so look along each wrap in good light, from both sides, before mixing any finish. Where the first gap sits tells you most about its cause."
            },
            {
              "type": "table",
              "caption": "Where gaps appear and why",
              "columns": [
                "Where",
                "Usual cause",
                "Fix while dry"
              ],
              "rows": [
                [
                  "Scattered along a plain wrap",
                  "Tension changed, or the thread fed at an angle",
                  "Burnish the turns together; relay if they will not close"
                ],
                [
                  "Where the wrap climbs the guide foot",
                  "Turns jumped the step at the foot toe",
                  "Back up and relay. If the foot needs a smoother ramp, unwrap and remove the guide first, and file only where the guide maker allows"
                ],
                [
                  "At the start of the wrap",
                  "Turns shifted before the tag end was trapped",
                  "Relay the start with turns tight against each other"
                ],
                [
                  "Near the finish of the wrap",
                  "Tension dropped while pulling the end through",
                  "Burnish, or relay the last few turns"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Closing a gap",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Stop wrapping as soon as you see a gap, and back the thread off to the turn before it.",
                "Relay the turns tight against the previous ones, keeping the thread square to the blank.",
                "For small gaps in a completed wrap that is still dry, before any finish, push the turns together with a burnisher or the back of a fingernail, working from the gap towards the end you can move.",
                "If turns will not stay closed, the tension is too low or the thread is sliding; unwind and rewrap that section."
              ]
            },
            {
              "type": "p",
              "text": "A smooth burnisher, such as a plastic pen barrel, closes gaps without fraying the thread. Do not burnish so hard that the blank is marked."
            }
          ]
        },
        {
          "heading": "Preventing gaps",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Keep the tension steady through the whole wrap.",
                "Lead each new turn against the last with the thread at right angles to the blank.",
                "Before wrapping, and only where the guide maker allows filing, file the foot toe into a smooth ramp so the thread climbs it rather than jumping it.",
                "Choose a thread that suits you. Fuji says conventional thread slips, so it has to be wound up the foot with no gaps, while its EZ thread flattens into a band and resists slipping, so turns can be laid over each other to fill gaps."
              ]
            },
            {
              "type": "p",
              "text": "Tension is covered in how tight rod wrapping thread should be. Open channels running along the side of a guide foot are a different fault; see what causes thread tunnels beside guide feet. For drills to make the hand movements steady, see how to practise wrapping a rod guide."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 8 of the complete guide: prepare guide feet and wrap the guides."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: EZ thread (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-does-line-touch-the-blank-in-a-spiral-layout",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why line touches the blank on a spiral rod",
      "seoTitle": "Line Touching the Blank on a Spiral Wrap Rod | K-Labs Studio",
      "summary": "Usually as the line passes the side of the blank after the butt guide. Fix it with a low rub guide, a transition adjustment or a protective wrap.",
      "metaDescription": "Why line touches the blank on a spiral-wrapped rod, where it happens, and the fixes: a low rub guide, moving a transition guide, frame height or a guard wrap.",
      "aliases": [
        "Why does line touch the blank in a spiral layout?",
        "spiral wrap line rubbing blank",
        "line rub spiral wrap",
        "rub guide spiral",
        "bumper guide spiral wrap"
      ],
      "tags": [
        "spiral",
        "casting",
        "troubleshooting",
        "rub guide spiral"
      ],
      "source": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF) (https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-is-a-spiral-wrapped-casting-rod",
        "where-should-a-spiral-wrap-transition-finish",
        "what-guides-work-for-a-spiral-wrapped-rod",
        "what-is-static-guide-testing"
      ],
      "sections": [
        {
          "heading": "Where it happens",
          "blocks": [
            {
              "type": "p",
              "text": "On a spiral rod, the line has to move from the butt guide on top to the guides underneath. As it passes the side of the blank between those guides, it can touch the blank, especially under load. Contact further along, between two underside guides, is a spacing fault of the ordinary kind and is fixed as on any rod."
            },
            {
              "type": "table",
              "caption": "Where the line touches, and what it means",
              "columns": [
                "Where",
                "Usual reason",
                "Fix"
              ],
              "rows": [
                [
                  "Between the butt guide and the first underside guide",
                  "The line passes the side of the blank",
                  "Low rub guide, or a protective thread wrap"
                ],
                [
                  "At a transition guide",
                  "The guide’s angle does not suit the line path",
                  "Adjust its angle a few degrees at a time, trying both directions"
                ],
                [
                  "Between two underside guides",
                  "Span too long for the bend",
                  "Unload, then close the span or add a guide; see the static check"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Kirkman’s rub guide and wrap",
          "blocks": [
            {
              "type": "p",
              "text": "Kirkman’s Simple Spiral accepts that the line may brush the blank between the butt guide and the second guide. If you do not want that, he fits a very low casting-style guide, which he calls a rub prevention guide, usually at about 90° and about halfway between the first two guides. To find the spot, wrap the guides, string the rod and load it, then note where the line touches the blank and put the rub guide there. It is an addition, not a transition guide, and the spacing of the other guides does not change."
            },
            {
              "type": "p",
              "text": "As an alternative, he protects the contact area with a wrap of size A thread and a few coats of finish, wide enough to cover the small movement of the contact point as the load changes. The line rubs the coated wrap instead of the blank. He says the rod performs the same with a rub guide, a wrap or neither."
            }
          ]
        },
        {
          "heading": "On a progressive transition",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Bend the blank with a separate loading line and run a lightly tensioned line from the reel through the taped guides. Find the span where it touches.",
                "Note the angle of the transition guide at that span, then unload the blank completely.",
                "Rotate that guide a few degrees one way, reload and check both the span before it and the span after it.",
                "Unload, return the guide to its original angle, and try the same few degrees the other way. Turning a guide can open one span and close the other, so test both directions rather than assuming which one helps.",
                "Keep the angle that clears both spans, and record it. If neither direction clears them, try a frame a little taller at that position."
              ]
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            },
            {
              "type": "p",
              "text": "The two layouts are compared, with a diagram, in what a spiral-wrapped casting rod is. Where the transition ends is covered in where a spiral transition finishes, and frame choice in what guides work for a spiral-wrapped rod."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-does-rod-finish-remain-tacky",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why rod thread finish can remain tacky",
      "seoTitle": "Why Is My Rod Finish Still Tacky? Causes and Fix | K-Labs Studio",
      "summary": "Usually an off-ratio measure, incomplete mixing or a cold room. Warmth helps a slow cure; a bad batch needs the maker’s repair method, often removal.",
      "metaDescription": "Why epoxy rod finish stays sticky: ratio, mixing and temperature, how to tell a slow cure from a failed one, and when to recoat or remove, per the maker.",
      "aliases": [
        "Why does rod finish remain tacky?",
        "rod finish still sticky",
        "epoxy finish not curing",
        "tacky guide wraps",
        "how to fix sticky rod finish"
      ],
      "tags": [
        "finishing",
        "troubleshooting",
        "curing",
        "sticky rod finish fix"
      ],
      "source": "Flex Coat: rod wrapping finish tips (https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips) | Flex Coat: measuring and mixing (https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing) | Mud Hole: epoxy finish mixing, applying and curing (https://help.mudhole.com/en-US/epoxy-finish-5014516) | ProKöte instructions (PDF) (https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE.pdf) | WEST SYSTEM: epoxy problem solver (https://www.westsystem.com/instruction/epoxy-problem-solver-faq/). Checked 27 Dec 2026.",
      "related": [
        "how-long-should-i-wait-before-using-a-newly-finished-rod",
        "how-much-epoxy-finish-should-i-use",
        "why-does-thread-finish-turn-cloudy",
        "how-do-i-troubleshoot-an-uneven-guide-wrap-finish"
      ],
      "sections": [
        {
          "heading": "Slow cure or failed cure?",
          "blocks": [
            {
              "type": "p",
              "text": "Two-part finish hardens by a chemical reaction between resin and hardener at the ratio the maker states, equal parts by volume for Flex Coat and ProKöte. If the measure is off or the mix incomplete, some of the finish has nothing to react with and stays soft however long you wait. If the ratio is right but the room is cold, the reaction is only slow. Telling which you have decides the fix."
            },
            {
              "type": "table",
              "caption": "Telling the cause",
              "columns": [
                "Sign",
                "Likely cause",
                "Next step"
              ],
              "rows": [
                [
                  "Every wrap from one batch is tacky; another batch cured",
                  "Ratio or mixing in that batch",
                  "Follow the maker’s repair method, below"
                ],
                [
                  "Everything tacky, and the room was cold",
                  "Slow cure",
                  "Warm the room and wait"
                ],
                [
                  "Soft patches or streaks within one wrap",
                  "Incomplete mixing",
                  "Remove the soft finish and recoat"
                ],
                [
                  "The foil sample is hard, but some wraps are tacky",
                  "Unmixed streaks on those wraps, or contamination",
                  "Treat those wraps as uncured; ask the maker"
                ]
              ]
            },
            {
              "type": "p",
              "text": "Flex Coat and Mud Hole both name unequal measurement and poor mixing; Mud Hole adds temperature. The leftover finish on the mixing foil is a useful warning: if it is soft, the batch was wrong. If it is hard, that does not prove every wrap cured, because an unmixed streak can end up on one wrap and not on the foil."
            }
          ]
        },
        {
          "heading": "If the room was cold",
          "blocks": [
            {
              "type": "p",
              "text": "WEST SYSTEM notes that low temperature slows the cure. ProKöte gives its best range as 70–80 °F (about 21–27 °C) and Flex Coat 65–90 °F (about 18–32 °C). Move the rod, still turning if the finish is soft enough to sag, into a warm space and give it another day before judging it."
            }
          ]
        },
        {
          "heading": "If the batch was wrong",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Set the rod aside where the soft wraps cannot touch anything, and do not sand, abrade or recoat a layer that is still tacky.",
                "Slightly sticky: Flex Coat says a well-mixed coat over a slightly sticky finish should cure the problem. Use that only for Flex Coat, measure carefully and mix thoroughly.",
                "Soft or gummy: WEST SYSTEM advises against putting more epoxy over epoxy that is not curing. Remove the soft finish, and the thread if it has soaked in, then rewrap and recoat.",
                "For any other product, or if you are unsure which you have, ask your finish maker before coating over it, with the product, batch and conditions."
              ]
            }
          ]
        },
        {
          "heading": "Preventing it",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Measure both parts exactly at the maker’s ratio, with syringes or graduated cups, and never less than the maker’s minimum.",
                "Mix slowly and thoroughly, scraping the sides and bottom of the cup, until the mix is completely clear.",
                "Warm the finish and the room before you start."
              ]
            },
            {
              "type": "p",
              "text": "Quantities are covered in how much rod wrap finish to mix, and cure times in how long to wait before fishing a newly finished rod."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Mud Hole: epoxy finish mixing, applying and curing"
            },
            {
              "type": "p",
              "text": "ProKöte instructions (PDF)"
            },
            {
              "type": "p",
              "text": "WEST SYSTEM: epoxy problem solver"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-does-thread-finish-turn-cloudy",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why clear thread finish can look cloudy",
      "seoTitle": "Why Rod Finish Goes Cloudy or Milky | K-Labs Studio",
      "summary": "In the cup, cloudiness is a normal stage of mixing. On the rod it is usually fine bubbles from fast mixing, or moisture from humidity or condensation.",
      "metaDescription": "Why epoxy rod finish turns cloudy or milky: mixing stages, fine bubbles, humidity and condensation, amine blush, and how to prevent and fix each.",
      "aliases": [
        "Why does thread finish turn cloudy?",
        "cloudy rod finish",
        "milky epoxy finish on rod wraps",
        "rod finish hazy",
        "amine blush rod finish"
      ],
      "tags": [
        "finishing",
        "troubleshooting"
      ],
      "source": "Flex Coat: measuring and mixing (https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing) | Flex Coat: rod wrapping finish tips (https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips) | WEST SYSTEM: epoxy problem solver (https://www.westsystem.com/instruction/epoxy-problem-solver-faq/) | WEST SYSTEM: surface preparation (https://www.westsystem.com/instruction/epoxy-basics/surface-preparation/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-avoid-bubbles-in-thread-finish",
        "why-does-rod-finish-remain-tacky",
        "how-do-i-troubleshoot-an-uneven-guide-wrap-finish",
        "what-causes-fisheyes-in-rod-finish"
      ],
      "sections": [
        {
          "heading": "When the cloudiness appeared",
          "blocks": [
            {
              "type": "p",
              "text": "Cloudy finish has different causes depending on when you first see it. Cloudiness in the mixing cup is usually a normal stage. Cloudiness that stays after mixing, or appears on the rod as the finish cures, has a cause worth finding before the next coat."
            },
            {
              "type": "table",
              "caption": "Causes of cloudy finish",
              "columns": [
                "When",
                "Cause",
                "What to do"
              ],
              "rows": [
                [
                  "While mixing",
                  "Normal: Flex Coat says its finish goes marbled, then cloudy, then marbled, then clear",
                  "Keep mixing slowly, scraping the cup, until it is crystal clear"
                ],
                [
                  "Stays milky after mixing",
                  "Very small bubbles from mixing too fast, or from paper cups and wooden sticks",
                  "Mix slowly in a clear, non-porous cup with a smooth stirrer"
                ],
                [
                  "Haze appears as it cures",
                  "Moisture from humidity or condensation reacting with the hardener",
                  "Cure in a warm, dry room; recoat once cured if the haze is on the surface"
                ],
                [
                  "Waxy, greasy film after cure",
                  "Amine blush, a by-product of some epoxies in damp conditions",
                  "If the film is on the surface, wash it off with water before recoating, as WEST SYSTEM advises for its epoxies, where your finish maker agrees"
                ],
                [
                  "Streaks that will not clear",
                  "Incomplete mixing",
                  "Remove and recoat with a fully mixed batch"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Moisture and temperature",
          "blocks": [
            {
              "type": "p",
              "text": "WEST SYSTEM explains, for clear epoxy coatings generally, that moisture from condensation or very humid conditions reacts with components of the uncured hardener and turns a clear coat cloudy. Condensation is most likely when a cold rod is brought into a warm room, or when the workshop cools overnight. Let the rod and the finish reach room temperature before coating, and keep the curing space warm and dry. Flex Coat likes its finish at about 80 °F (about 27 °C) before measuring, and says it works best between 65 and 90 °F."
            }
          ]
        },
        {
          "heading": "Fixing a cloudy coat",
          "blocks": [
            {
              "type": "list",
              "items": [
                "A waxy film on the surface: once cured, wash with water, dry, lightly abrade and recoat thinly, if your finish maker’s instructions allow a recoat. A haze through the coat rather than on it will not wash off.",
                "Fine bubbles through the coat: they will not clear. Level and recoat if they spoil the look; prevent them next time.",
                "Cloudiness with tackiness: treat it as a cure problem first."
              ]
            },
            {
              "type": "p",
              "text": "For a tacky coat, see why rod finish stays tacky. Bubble prevention is covered in how to avoid bubbles in thread finish, and the full fault list in the uneven wrap finish troubleshooting page."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "WEST SYSTEM: epoxy problem solver"
            },
            {
              "type": "p",
              "text": "WEST SYSTEM: surface preparation"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. WEST SYSTEM writes about epoxy generally, not rod finish; treat it as background."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-check-casting-performance-after-a-build",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Checking casting performance on a finished rod",
      "summary": "Compare repeat casts with the intended outfit and keep a short record of distance, control and any recurring line problems.",
      "aliases": [
        "How do I check casting performance after a build?",
        "check casting performance after a build",
        "How to check casting performance after a build"
      ],
      "tags": [
        "casting",
        "lines",
        "reel",
        "matching"
      ],
      "source": "Fuji Kogyo, 2023 reference guide specifications (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | K-Labs surf rod length comparison (https://klabs.co.nz/12ft-vs-13ft-vs-14ft-surf-rod-casting-distance/) | K-Labs guide to surfcasting distance (https://klabs.co.nz/why-surfcasting-rods-dont-cast-farther-nz/) | K-Labs glass and carbon surf rod comparison (https://klabs.co.nz/glass-vs-carbon-surf-rods-the-real-difference-isnt-what-most-people-think/)",
      "related": [
        "why-does-my-rod-cast-poorly-despite-premium-components",
        "what-causes-line-slap-during-a-cast",
        "how-does-reel-size-influence-spinning-guide-placement",
        "how-do-i-select-guides-for-braid-and-leader-knots"
      ],
      "sections": [
        {
          "heading": "When to cast, and a trial log",
          "blocks": [
            {
              "type": "p",
              "text": "Cast only once the finish and adhesives have fully cured to the product label, every guide is wrapped and the tip-top is secure. Use a hookless practice weight within the rod’s rating, start with gentle casts, and wear eye protection. Choose an open area clear of people, with no overhead power lines in any direction you might cast: carbon fibre conducts electricity. Cast only after a static check has passed, and increase effort only when nothing slaps, catches or moves."
            },
            {
              "type": "table",
              "caption": "Casting trial log",
              "columns": [
                "Field",
                "Trial 1",
                "Trial 2"
              ],
              "rows": [
                [
                  "Rod and reel",
                  "",
                  ""
                ],
                [
                  "Line, leader and knot",
                  "",
                  ""
                ],
                [
                  "Rig weight",
                  "",
                  ""
                ],
                [
                  "Wind and direction",
                  "",
                  ""
                ],
                [
                  "Casts made",
                  "",
                  ""
                ],
                [
                  "Typical distance, and the spread",
                  "",
                  ""
                ],
                [
                  "Knot catching, line slap or overruns",
                  "",
                  ""
                ],
                [
                  "Notes",
                  "",
                  ""
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Define what counts as a good cast",
          "blocks": [
            {
              "type": "p",
              "text": "Choose a task the customer will actually use, such as placing a small lure near a target rather than throwing as far as possible. Pick the intended reel, line, leader and a lure within the rod’s specified range. Record those along with wind direction and the reference rod, if you use one."
            }
          ]
        },
        {
          "heading": "Keep the comparison repeatable",
          "blocks": [
            {
              "type": "p",
              "text": "For each setup, make a series of comparable casts in the same direction. Keep the caster, target and rig consistent where possible. Record where the casts land and note how often the knot catches, line hits the blank or the spool overruns. One unusually long cast tells you little about a recurring problem."
            }
          ]
        },
        {
          "heading": "Report the conditions with the result",
          "blocks": [
            {
              "type": "p",
              "text": "Say which conditions you actually checked. For example, a rod may place repeated casts accurately with a short leader while the customer’s longer leader brings the knot into the running train. Record that as a different setup to assess rather than treating it as covered by the first result."
            }
          ]
        },
        {
          "heading": "Compare surf rods with the same fishing rig",
          "blocks": [
            {
              "type": "p",
              "text": "When checking whether extra length helps, alternate candidate rods with the same caster, casting style, reel and line where practical. Use a representative total payload within both rods’ ratings. Compare a series of casts and note changes in wind. Record repeatable distance and control alongside the best cast."
            },
            {
              "type": "p",
              "text": "Use the K-Labs surf rod length comparison and K-Labs guide to surfcasting distance to frame the trial. Glass and carbon builds may load differently with the same rig, so record the blank construction and action described by the maker. See the K-Labs glass and carbon surf rod comparison."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 10 of the complete guide: inspect, test and care for the finished rod."
            }
          ]
        }
      ],
      "seoTitle": "How to Test Cast a New Custom Rod | K-Labs Studio",
      "metaDescription": "How to check casting performance after a build: when to cast, a repeatable trial, an empty trial log, and comparing surf rod lengths fairly.",
      "published": "2026-11-28"
    },
    {
      "id": "what-are-checks-and-trim-rings-used-for",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Where checks and trim rings fit on a rod handle",
      "seoTitle": "Reel Seat Trim Rings and Seat Front Rings | K-Labs Studio",
      "summary": "Trim rings and seat-front rings finish the joins between a reel seat and its grips. Fuji sizes its rings to the matching Fuji seat, so match the seat model.",
      "metaDescription": "Reel seat trim rings, seat-front rings and nut rings: what each does, how Fuji sizes them to the seat, the two diameters to check, and where checks fit instead.",
      "aliases": [
        "What are checks and trim rings used for?",
        "reel seat trim ring",
        "seat front ring",
        "trim rings rod handle",
        "nut ring reel seat"
      ],
      "tags": [
        "handles",
        "reel-seats",
        "fittings"
      ],
      "source": "Fuji: metal parts, winding checks and seat rings (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_metalparts.pdf) | Fuji: DPS spinning pipe seat specifications (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-is-a-winding-check",
        "how-do-i-choose-the-correct-reel-seat-size",
        "how-do-i-plan-a-split-grip-layout",
        "what-are-reel-seat-arbors-and-why-are-they-used"
      ],
      "sections": [
        {
          "heading": "Two kinds of ring",
          "blocks": [
            {
              "type": "p",
              "text": "A winding check fits the blank. The rings around a reel seat are made to suit a seat: they finish the join between the seat end and a grip. Before ordering one, find the surface it actually meets, the seat’s end face, a step on the seat body or the nut, because that sets the bore and outside diameter it needs. Checks at the front of a grip are covered in what a winding check does on a fishing rod."
            },
            {
              "type": "table",
              "caption": "Rings around a reel seat",
              "columns": [
                "Ring",
                "Where it sits",
                "Sized to"
              ],
              "rows": [
                [
                  "Seat-front ring",
                  "Between the front of the seat and a fixed foregrip",
                  "For Fuji, the matching Fuji seat size"
                ],
                [
                  "Nut ring",
                  "Behind or around a seat’s locking nut",
                  "The specific seat model"
                ],
                [
                  "Colour or trim ring",
                  "A thin decorative ring at a seat end",
                  "The specific seat model"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "How Fuji sizes them",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s seat-front rings are sized to match its own pipe seats. The figures below are from its metal parts sheet; each ring is 5 mm wide. A size 16 ring’s 15.5 mm bore matches the inside diameter of a size 16 DPS seat, not its 18.3 mm barrel, so the ring fits over the blank or arbor and butts against the seat’s end face; it does not slide over the seat body. Other makers’ rings follow their own drawings."
            },
            {
              "type": "table",
              "caption": "Fuji seat-front rings, in millimetres",
              "columns": [
                "Seat size",
                "Bore",
                "Outside, smaller end",
                "Outside, larger end"
              ],
              "rows": [
                [
                  "16",
                  "15.5",
                  "17.0",
                  "19.0"
                ],
                [
                  "17",
                  "17.0",
                  "18.5",
                  "20.0"
                ],
                [
                  "18",
                  "18.0",
                  "19.5",
                  "21.0"
                ],
                [
                  "20",
                  "20.0",
                  "21.5",
                  "23.0"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Fuji also lists thin colour rings for each DPS seat size, with a 1.2 mm width, and nut rings for named seat models. Because these rings are model-specific, order them with the seat."
            }
          ]
        },
        {
          "heading": "Checking the fit",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Identify the face the ring meets on your seat, and check the ring’s bore and outside against the seat drawing at that face.",
                "In the dry fit, slide the ring on to that face and check it sits square without rocking.",
                "Compare the ring’s outside with the grip end it meets, so there is no step.",
                "Include the ring’s width when you measure the handle, because it moves the grip along the blank."
              ]
            },
            {
              "type": "p",
              "text": "Seat sizes are explained in choosing the correct reel seat size, arbors in what reel-seat arbors do, and the order of fitting in planning a split-grip rod handle."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 6 of the complete guide: assemble and seal the handle."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: metal parts, winding checks and seat rings (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: DPS spinning pipe seat specifications (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "when-is-replacement-better-than-repair",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "When to replace a rod part instead of repairing it",
      "seoTitle": "Rod Repair or Replace? A Decision Guide | K-Labs Studio",
      "summary": "Repair when parts exist and the cost is well below the rod’s value. Replace when the blank is badly damaged, or a warranty covers it.",
      "metaDescription": "Repair or replace a fishing rod: a decision table on cost against value, part availability, warranty, maker repair services such as CTS’s, and lost length.",
      "aliases": [
        "When is replacement better than repair?",
        "repair or replace fishing rod",
        "is my rod worth repairing",
        "broken rod tip repair or replace",
        "rod warranty repair"
      ],
      "tags": [
        "repairs",
        "warranty",
        "decisions"
      ],
      "source": "CTS: rod repairs and warranty support (https://ctsfishing.com/repairs/) | K-Labs: why fishing rod tips break (https://klabs.co.nz/why-fishing-rod-tips-break-nz/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-quote-a-rod-repair",
        "recording-a-rod-tip-repair",
        "how-do-i-estimate-time-for-a-rod-repair",
        "how-do-i-document-a-repair-before-starting"
      ],
      "sections": [
        {
          "heading": "Check the warranty first",
          "blocks": [
            {
              "type": "p",
              "text": "Before quoting, ask where the rod came from. A maker’s warranty or repair service may be the better route. CTS’s warranty covers defects in workmanship and materials, limited to repair or replacement of the rod or blank, and excludes accidents, overloading, misuse and modification or customisation. CTS also offers a repair service for accidental breakage for a small administrative fee. Other makers differ, so check theirs. A warranty claim is the owner’s to make and the maker decides it, so present it as a route to try, not a promise of replacement, and check the maker’s current terms before quoting."
            }
          ]
        },
        {
          "heading": "A decision table",
          "blocks": [
            {
              "type": "table",
              "caption": "Repair or replace",
              "columns": [
                "Question",
                "Points to repair",
                "Points to replace"
              ],
              "rows": [
                [
                  "Cost against value",
                  "The repair costs well under the rod’s replacement cost",
                  "The repair approaches the cost of a new rod"
                ],
                [
                  "Parts",
                  "Matching guides, tip-top or seat are available",
                  "The part is discontinued and nothing close fits"
                ],
                [
                  "Blank damage",
                  "A broken guide, tip-top, seat or wrap; a tip break near the end",
                  "A break mid-section, crush damage or a cracked join"
                ],
                [
                  "Lost length",
                  "A few centimetres off the tip is acceptable to the angler",
                  "The shortened rod no longer suits its use"
                ],
                [
                  "Warranty or maker repair",
                  "Not available",
                  "Available: refer the owner to the maker, who decides the outcome"
                ],
                [
                  "Sentiment",
                  "The rod matters to the owner beyond its value",
                  "It does not"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Explain the choice",
          "blocks": [
            {
              "type": "p",
              "text": "Write the options down for the customer with the cost of each and what they will get back: a repaired rod that may fish a little differently, or a new one. Quoting is covered in how to quote a rod repair, time in estimating time for a rod repair, recording the work in documenting a repair before starting and recording a rod tip repair. K-Labs’ article on why rod tips break covers the common causes."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CTS: rod repairs and warranty support"
            },
            {
              "type": "p",
              "text": "K-Labs: why fishing rod tips break"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "can-i-replace-a-damaged-guide-ring",
      "category": "repairs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Can a damaged rod guide insert be replaced?",
      "seoTitle": "Can You Replace a Rod Guide Insert? Guide Repair | K-Labs Studio",
      "summary": "Not practically for most modern guides: replace the whole guide with the same model and rewrap it. A tip-top is usually glued, but check how it is held first.",
      "metaDescription": "Whether a damaged rod guide insert can be replaced: why the whole guide is the usual repair, matching the replacement, and how to remove and rewrap one guide.",
      "aliases": [
        "Can I replace a damaged guide ring?",
        "replace a damaged guide ring",
        "replace guide insert",
        "fix broken rod guide",
        "replace one rod guide"
      ],
      "tags": [
        "repairs",
        "guides",
        "wraps"
      ],
      "source": "Shimano Canada FAQ | Fuji: how to read product codes | Flex Coat: rod wrapping finish tips (tip 13) | Mud Hole: removing guides, replacing a tip-top. Checked 27 Dec 2026.",
      "related": [
        "why-do-guides-crack-or-lose-inserts",
        "what-does-guide-size-numbering-mean",
        "how-tight-should-rod-wrapping-thread-be",
        "why-does-thread-finish-crack-near-a-guide-foot"
      ],
      "sections": [
        {
          "heading": "Replace the guide, not the ring",
          "blocks": [
            {
              "type": "p",
              "text": "A modern guide ring is bonded into its frame during manufacture, and the two are sold as one part. Swapping just the ring is not a practical repair for most builders, and makers generally supply a whole guide instead. Shimano, for example, does not repair guides in house; for a few series it sends a replacement guide for the rod to be repaired locally. Fitting a new guide of the same model keeps the ring size, frame height and foot the same as the rest of the rod."
            }
          ]
        },
        {
          "heading": "What to replace",
          "blocks": [
            {
              "type": "table",
              "caption": "Damage and the usual repair",
              "columns": [
                "Damage",
                "Repair"
              ],
              "rows": [
                [
                  "Running or stripper guide: chipped, cracked or missing ring",
                  "Remove and replace the whole guide"
                ],
                [
                  "Bent frame",
                  "Replace the guide; do not bend it back"
                ],
                [
                  "Tip-top ring damaged or missing",
                  "Replace the tip-top, after finding out what holds it: usually hot-melt cement, sometimes epoxy or a thread wrap"
                ],
                [
                  "Wrap or finish damaged, guide sound",
                  "Rewrap the existing guide"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Identify the guide before ordering. Fuji’s product codes encode the frame type, frame material, ring material and ring size, and its how-to-read page explains each letter. Measure the ring and the foot length if there is no code, and order the same model. Guide size numbering is explained in what guide size numbers mean."
            }
          ]
        },
        {
          "heading": "Removing and rewrapping one guide",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Photograph the guide and measure its position from the tip-top so the new guide goes back in exactly the same place.",
                "Shave the finish away along the foot with a sharp blade held at a low angle, cutting towards the guide foot and stopping at the thread rather than cutting down to the blank. Flex Coat recommends shaving or planing through the finish; solvents will not remove cured finish.",
                "Lift the guide off, then unwind or peel any remaining thread and underwrap, and scrape remaining finish off at a low angle without cutting into the blank.",
                "Check the blank where the guide sat for any cut or crack. If there is one, stop and have it assessed.",
                "Tape the new guide in place, check its alignment with the guides either side, and wrap it with matching thread.",
                "Finish the wrap with a measured batch and blend it to the neighbouring wraps."
              ]
            },
            {
              "type": "p",
              "text": "Mud Hole describes softening the finish with a quick pass of a lighter before cutting. Shaving alone is the safer starting point. If you do use a flame, keep it brief and moving, keep it off the bare blank, stop if the finish will not soften after a pass or two, and never use one while solvent or solvent-soaked rags are open nearby. Thread tension and a cracked finish at the foot are covered in how tight rod wrapping thread should be and why thread finish cracks near a guide foot."
            }
          ]
        },
        {
          "heading": "Replacing a tip-top",
          "blocks": [
            {
              "type": "p",
              "text": "Find out what holds the part before you apply heat. Tip-tops are usually fixed with hot-melt cement, which softens with gentle heat, but some are bonded with epoxy and some are also thread-wrapped. Ask the rod or blank maker, or look at the build record. If the adhesive is unknown, warm the tube in short passes and try a straight pull after each one. If it will not move after a few passes, stop: more heat risks the blank. Cut the tube away carefully or refer the rod rather than keep heating. Keep all heat off the bare blank and within any limit the blank maker gives."
            },
            {
              "type": "p",
              "text": "Where it is hot-melt, gentle heat on the tube and a straight pull will remove it, as Mud Hole advises; it says never twist it off. Measure the tube size and the ring size and buy a tip-top of the right style. Tube sizes are in 64ths of an inch, and many makers, Fuji among them, also give the bore in millimetres: a size 6 tube is 6/64 in, about 2.4 mm. The blank tip must go all the way into the new tube, and the ring must be aligned with the running guides before the adhesive sets."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Shimano Canada: FAQ (guide repairs)"
            },
            {
              "type": "p",
              "text": "Fuji: how to read product codes"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "Mud Hole: removing saltwater rod guides"
            },
            {
              "type": "p",
              "text": "Mud Hole: replacing a tip-top"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-does-a-ferrule-joint-loosen-during-fishing",
      "category": "repairs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why a fishing rod ferrule works loose",
      "seoTitle": "Why Rod Ferrules Come Loose When Fishing | K-Labs Studio",
      "summary": "Usually the joint was never fully seated, or dirt stopped it seating, and casting then works it loose. Clean it, seat it firmly and check it often.",
      "metaDescription": "Why rod ferrules work loose while fishing, how to seat and check them, when a gap is normal, and the signs of a worn or cracked ferrule that needs repair.",
      "aliases": [
        "Why does a ferrule joint loosen during fishing?",
        "a ferrule joint loosen during fishing",
        "rod sections keep coming apart",
        "loose rod ferrule",
        "ferrule keeps twisting"
      ],
      "tags": [
        "repairs",
        "ferrules",
        "care"
      ],
      "source": "Scott Fly Rods: care and maintenance | Orvis: how not to break your fly rod | K-Labs complete guide, ch. 10. Checked 27 Dec 2026.",
      "related": [
        "how-should-i-store-multi-piece-rods",
        "how-do-i-inspect-a-custom-rod-before-a-fishing-trip",
        "why-does-a-rod-bend-unevenly"
      ],
      "sections": [
        {
          "heading": "Why it matters",
          "blocks": [
            {
              "type": "p",
              "text": "A ferrule holds two sections together by friction over a short overlap. As it backs out, Orvis explains, less and less material joins the sections while the rod flexes, until the joint can crack the female end or snap the male. A loose ferrule is one of the commonest causes of a rod breaking in use, so it is worth finding the reason rather than just pushing it back together."
            }
          ]
        },
        {
          "heading": "Common causes",
          "blocks": [
            {
              "type": "table",
              "caption": "Why ferrules work loose",
              "columns": [
                "Cause",
                "Sign",
                "Fix"
              ],
              "rows": [
                [
                  "Not fully seated",
                  "Joint moves or twists after a few casts",
                  "Seat it firmly, as below, and check it during the day"
                ],
                [
                  "Dirt or grit in the joint",
                  "Joint feels gritty or stops short",
                  "Clean both surfaces and dry them before assembly"
                ],
                [
                  "Heavy or repeated casting",
                  "Joint loosens during spey, roll or heavy-line casts",
                  "Check it more often; Scott specifically advises this"
                ],
                [
                  "Wear",
                  "Joint seats further each season, or slips however hard it is pushed",
                  "Have the blank maker assess it"
                ],
                [
                  "Crack in the female end",
                  "A split, a click, or a joint that never feels firm",
                  "Stop using the rod; have it assessed"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Seating a ferrule properly",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Wipe both parts of the joint clean and dry. Grit makes a joint feel tight before it is fully home.",
                "Hold the sections close to the joint, not by the guides.",
                "Follow your rod maker’s instructions for that joint. Scott, for its rods, describes starting with the guides a little out of line, then pushing the sections together firmly with a twisting motion until they are aligned and tightly seated; where a maker says to push straight, do that instead.",
                "Check the guides are aligned and the joint is tight.",
                "Take it apart the way the maker describes, with your hands close to the joint, never by the guides; twist only if the maker’s method includes it."
              ]
            },
            {
              "type": "p",
              "text": "Some internal (spigot) ferrules are designed to leave a gap when seated. Scott gives 1/8 to 1/2 in (about 3 to 13 mm) for its internal ferrules, to allow for flex and wear. Do not try to close a designed gap by force; follow the instructions for your rod. Use ferrule wax only if the rod maker recommends it for that ferrule."
            }
          ]
        },
        {
          "heading": "Check it while you fish",
          "blocks": [
            {
              "type": "p",
              "text": "Check each joint every so often while you fish, and reseat it if it has moved. If a joint keeps coming loose after cleaning and proper seating, record which joint, whether it twisted or pulled out, and how far, and send that with the rod to the blank maker. Orvis also warns against leaving a rod in a hot car, which can damage the blank, glue and cork. A joint stuck after heat should be left to cool before you pull it apart, with your hands close to the joint."
            },
            {
              "type": "caution",
              "text": "If the female end of a ferrule shows a split, or the joint makes a click under load, stop using the rod. Do not tape over it and keep fishing."
            },
            {
              "type": "p",
              "text": "Storing a multi-piece rod and checking it before a trip are covered in how to store multi-piece rods and how to inspect a custom rod before a fishing trip."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Scott Fly Rods: care and maintenance (via Flyfish Europe)"
            },
            {
              "type": "p",
              "text": "Orvis: how not to break your fly rod"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-many-running-guides-should-i-use",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How many running guides a rod needs",
      "seoTitle": "How Many Guides Should a Fishing Rod Have? | K-Labs Studio",
      "summary": "Enough that the loaded line stays clear of the blank. Published casting charts list 7 to 13 guides including the entry guides; the static check decides.",
      "metaDescription": "How many guides a rod needs: what published charts give by length and rod type, why casting rods take more, and how to check the count with a static line test.",
      "aliases": [
        "How many running guides should I use?",
        "how many guides on a fishing rod",
        "number of guides on a rod",
        "how many guides for a 7 foot rod",
        "rod guide count"
      ],
      "tags": [
        "guides",
        "spacing",
        "number of guides on a rod"
      ],
      "source": "American Tackle: TiForged double-foot casting and micro casting spacing charts (PDF) | Fuji: 2023 reference guide specifications. Checked 27 Dec 2026.",
      "related": [
        "what-is-static-guide-testing",
        "what-is-the-difference-between-reduction-guides-and-running-guides",
        "how-do-i-determine-guide-spacing-on-a-spinning-rod",
        "how-do-i-determine-guide-spacing-on-a-casting-rod"
      ],
      "sections": [
        {
          "heading": "The rule that decides the count",
          "blocks": [
            {
              "type": "p",
              "text": "A rod has enough guides when, under load, the line stays clear of the blank between every pair of guides and turns by a similar small angle at each one. Fewer guides weigh less; too few let the line come down onto the blank between them. Every chart is a starting point for that test."
            }
          ]
        },
        {
          "heading": "What published charts give",
          "blocks": [
            {
              "type": "table",
              "caption": "Total guides listed, including the stripper and entry guides but not the tip-top, from two American Tackle casting charts",
              "columns": [
                "Rod length",
                "Double-foot casting kit",
                "Micro casting kit"
              ],
              "rows": [
                [
                  "6 ft 0 in (1.83 m)",
                  "Not listed",
                  "9"
                ],
                [
                  "6 ft 6 in (1.98 m)",
                  "7",
                  "10"
                ],
                [
                  "7 ft 0 in (2.13 m)",
                  "8",
                  "11"
                ],
                [
                  "7 ft 6 in (2.29 m)",
                  "9",
                  "12"
                ],
                [
                  "8 ft 0 in (2.44 m)",
                  "8",
                  "13"
                ],
                [
                  "9 ft 0 in (2.74 m)",
                  "10",
                  "Not listed"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "These are totals. The running guides are the ones after the stripper and any other entry guides, so count every station the chart lists, then take off the entry guides it names before comparing runner counts. Micro guides are small and low, so the line sits close to the blank and needs more support points; the same 8 ft rod takes 8 standard double-foot guides or 13 micro guides. The double-foot chart gives 9 guides at 7 ft 6 in but 8 at 8 ft. It does not say why, and a guide count tells you nothing about a blank’s action, so read each row as a starting point for the blanks it was drawn up for."
            },
            {
              "type": "p",
              "text": "Fuji’s 2023 reference sheets show a similar pattern. Its example spinning set for a 5 ft 6 in rod has seven guides plus the top. For PE line, Fuji says not to add guides first when moving them towards the reel: adjust spacing with the same number, and add a guide only in the light tip section if one is still needed."
            }
          ]
        },
        {
          "heading": "Why casting rods carry more guides",
          "blocks": [
            {
              "type": "p",
              "text": "On a casting rod the guides sit on top of the blank, on the outside of the bend, so the line is pulled down towards the blank between every pair. More guides are needed to keep it off. On a spinning rod the guides hang below, on the inside of the bend, and the line is held away from the blank. That is also why a casting rod spun into a spiral wrap can often use the same positions without adding guides."
            }
          ]
        },
        {
          "heading": "Checking the count on your blank",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Tape the guides at your chart positions and fit the reel.",
                "Thread a line from the reel through all the guides, then bend the blank with a separate loading line, as in the static check.",
                "Look for any span where the line touches the blank or passes very close to it, and for any guide where the line turns much more sharply than at its neighbours.",
                "Close the gap by moving the neighbouring guides first; add a guide only if the span is still too long.",
                "Remove a guide only if the line still stays clear of the blank with it taken off. Unload the blank before moving any guide."
              ]
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            },
            {
              "type": "p",
              "text": "Most extra guides end up in the tip section, where the bend is tightest. Record which span you changed in the build notes. For the full layout method see the guide spacing pages for spinning and casting rods, what static guide testing checks, and the guide placement chapter of the complete guide."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "American Tackle: TiForged double-foot casting kit spacing (PDF)"
            },
            {
              "type": "p",
              "text": "American Tackle: TiForged micro casting kit spacing (PDF)"
            },
            {
              "type": "p",
              "text": "American Tackle: guide spacing charts"
            },
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Counts read from the published charts; kits are examples, not endorsements."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-static-guide-testing",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What a static guide check tells you",
      "seoTitle": "Static Guide Test: How to Check Rod Guide Spacing | K-Labs Studio",
      "summary": "A guide spacing check: bend the rod with a loading line and watch a light line from the reel stay clear of the blank and turn evenly at each guide.",
      "metaDescription": "How to do a static guide test: the two-line method, what passes and fails, with a diagram, how to correct the spacing, and what the test cannot prove.",
      "aliases": [
        "What is static guide testing?",
        "static load test rod guides",
        "how to static test guide spacing",
        "guide spacing test",
        "static guide check"
      ],
      "tags": [
        "guides",
        "spacing",
        "testing",
        "guide spacing test"
      ],
      "source": "Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | Anglers Resource (Fuji distributor): static load tutorial (https://anglersresource.net/our-resources/static-load-tutorial/). Checked 27 Dec 2026. K-Labs complete guide, ch. 7. Diagram: K-Labs schematic.",
      "related": [
        "how-do-i-determine-guide-spacing-on-a-spinning-rod",
        "how-do-i-determine-guide-spacing-on-a-casting-rod",
        "how-many-running-guides-should-i-use",
        "how-do-i-check-casting-performance-after-a-build"
      ],
      "sections": [
        {
          "heading": "What the check shows",
          "blocks": [
            {
              "type": "p",
              "text": "A spacing chart or calculator gives starting positions. It cannot see your blank’s bend or your guides’ heights. The static check shows the loaded line path on your own blank: with the tip-top secured, the guides taped on and the blank bent, you look at whether the line stays clear of the blank and turns evenly at each guide. Fuji ends its KR layout procedures with this check."
            },
            {
              "type": "figure",
              "src": "/assets/knowledge/static-guide-check.svg",
              "alt": "Two casting rods bent under load with guides on top. On the left, closely spaced guides keep the line clear of the blank. On the right, two guides fewer leave a long gap, and the line pulls into a straight chord and rests on the blank.",
              "caption": "Too long a span lets the line pull straight across the bend. On a casting rod it then touches the blank.",
              "width": 720,
              "height": 400
            }
          ]
        },
        {
          "heading": "How to do it",
          "blocks": [
            {
              "type": "p",
              "text": "The static check, as set out in the complete guide’s layout chapter, uses two lines. With the tip-top secured and the guides taped, a loading line tied to the tip bends the blank under a slow, controlled pull, and a second line runs from the reel through every guide with just enough tension to show its path. That path line is always straight between guides, so a straight span is not a fault. Look for the line touching the blank, passing so close that a little more bend would make contact, or turning much more sharply at one guide than at its neighbours. Unload the blank completely before moving anything. The check shows the loaded line path only: it cannot show how coils behave in a cast, how load is shared between guides, or how the rod rolls in the hand."
            },
            {
              "type": "steps",
              "items": [
                "Fit the reel to the cured handle, tape all the guides firmly by both feet, and fit the tip-top securely.",
                "Hold the butt in a padded fixture so it cannot slide or twist.",
                "Tie a loading line to the tip that bypasses the guides; it does the bending.",
                "Run a second line from the reel through every guide and the tip-top, with just enough tension to show its path.",
                "Pull the loading line slowly to bend the rod through the working angles it will see. Look along the bend.",
                "Unload completely before moving any guide. Move, change height or add a guide, then recheck both neighbouring spans."
              ]
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            }
          ]
        },
        {
          "heading": "Pass and fail",
          "blocks": [
            {
              "type": "table",
              "caption": "Reading the static check",
              "columns": [
                "You see",
                "Meaning",
                "Action"
              ],
              "rows": [
                [
                  "The line clear of the blank, turning by a similar small angle at each guide",
                  "Pass",
                  "Mark the positions"
                ],
                [
                  "The line touching the blank in a span",
                  "Fail, most often on casting rods, where it shows on the outside of the bend",
                  "Unload, then close the span by moving the neighbours, or add a guide"
                ],
                [
                  "The line clear, but so close that a little more bend would touch",
                  "Too little clearance",
                  "Treat as a fail at the heaviest working bend"
                ],
                [
                  "One guide turning the line much more sharply than its neighbours",
                  "The spacing either side is uneven",
                  "Even out the spacing either side, then recheck both spans"
                ],
                [
                  "Straight line between two guides",
                  "Normal: a tensioned line is always straight between guides",
                  "None on its own"
                ]
              ]
            }
          ]
        },
        {
          "heading": "What it cannot tell you",
          "blocks": [
            {
              "type": "p",
              "text": "A static check shows the loaded line path, and only for the bends you tried. It cannot show how spinning coils, spool fill, knots and lure weight behave in flight, how the load is actually shared between the guides, or how the rod rolls in an angler’s hand, because the butt is clamped. Check casting with gentle casts after the rod has fully cured, as described in how to check casting performance after a build. The complete guide’s layout chapter has the full procedure, and Anglers Resource, a Fuji distributor, publishes a static load tutorial."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Anglers Resource (Fuji distributor): static load tutorial"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The diagram is a K-Labs schematic."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-the-difference-between-rod-building-epoxy-adhesive-and-thread-finish",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Rod-building epoxy adhesive and thread finish",
      "seoTitle": "Rod Building Epoxy Glue vs Thread Finish | K-Labs Studio",
      "summary": "Glue is thick and gap-filling, made to bond the handle and seat. Finish is thin, clear and self-levelling, made to coat thread. Do not swap them.",
      "metaDescription": "Rod-building epoxy glue vs thread finish: what each is made for, why they cannot be swapped, quick-set epoxy risks, and a wrong-product example.",
      "aliases": [
        "What is the difference between rod-building epoxy adhesive and thread finish?",
        "epoxy glue vs rod finish",
        "can I use rod finish as glue",
        "five minute epoxy for reel seat",
        "which epoxy for rod building"
      ],
      "tags": [
        "adhesives",
        "finishing"
      ],
      "source": "Flex Coat: rod builders epoxy glue (https://flexcoat.com/products/rod-builders-epoxy-glue) | Flex Coat: rod wrapping finish (https://flexcoat.com/products/flex-coat-rod-wrapping-finish) | Flex Coat: rod wrapping finish tips (https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips) | Mud Hole: epoxy finish mixing, applying and curing (https://help.mudhole.com/en-US/epoxy-finish-5014516). Checked 27 Dec 2026.",
      "related": [
        "how-long-should-i-wait-before-using-a-newly-finished-rod",
        "how-do-i-prevent-a-reel-seat-from-rotating",
        "how-much-epoxy-finish-should-i-use",
        "keeping-glue-where-it-belongs-on-a-rod-handle"
      ],
      "sections": [
        {
          "heading": "Two jobs, two products",
          "blocks": [
            {
              "type": "p",
              "text": "Both are two-part epoxies, but they are formulated for opposite jobs. An assembly adhesive has to fill the gaps between a blank, arbors and a seat or grip, and hold them against twisting and pulling loads. A thread finish has to flow into the thread, level itself into a smooth clear coat, stay flexible as the blank bends, and stay clear in sunlight. Flex Coat sells separate products for each. The times in the table are examples for named products, not rules for each kind; read the label."
            },
            {
              "type": "table",
              "caption": "Assembly adhesive and thread finish compared",
              "columns": [
                "",
                "Assembly adhesive (rod-building epoxy glue)",
                "Thread finish"
              ],
              "rows": [
                [
                  "Job",
                  "Bond handle parts, seats, butt caps and fixed ferrule inserts; never the joint between removable sections",
                  "Coat and seal thread wraps"
                ],
                [
                  "Consistency",
                  "Thick, gap-filling, stays where you put it",
                  "Thin, self-levelling, soaks into thread"
                ],
                [
                  "Working time",
                  "Example: Flex Coat’s glue, 20 minutes pot life",
                  "Example: ProKöte, 30–45 minutes at room temperature"
                ],
                [
                  "Cure",
                  "Example: Flex Coat’s glue, full strength in 2 hours",
                  "Example: most need a full 24 hours"
                ],
                [
                  "Appearance",
                  "Not made to be seen",
                  "Clear, glossy, often with UV protection"
                ],
                [
                  "Flexibility",
                  "Made for strength in the joint",
                  "Flex Coat puts its flexible component in the hardener"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Why not swap them",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Finish used as glue runs out of the joint, leaves voids and gives a weaker bond under twisting load: a common start to a reel seat that turns.",
                "Glue used as finish will not level or soak into the thread properly, and is likely to cure lumpy and less clear.",
                "Quick-set epoxies give only a few minutes to position a part. Use one only where the component maker allows it, and check the product is sold for that job."
              ]
            }
          ]
        },
        {
          "heading": "A wrong-product example",
          "blocks": [
            {
              "type": "p",
              "text": "Illustrative example: a builder runs out of glue and bonds a reel seat with leftover thread finish. It looks fine when dry, but finish is thin and self-levelling, so much of it drains out of the gap before it gels. After a few trips the seat turns on the blank. The fix is to remove the seat and refit it with assembly adhesive; see how to stop a reel seat rotating."
            }
          ]
        },
        {
          "heading": "Keep the record straight",
          "blocks": [
            {
              "type": "p",
              "text": "Write down both products, with batch numbers, on the build record. Flex Coat also makes more than one finish build, such as High Build and Lite Build; record which one you used. Cure times for each are in how long to wait before fishing a newly finished rod, and keeping glue off the handle in keeping glue where it belongs on a rod handle."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 9 of the complete guide: apply thread finish and let it cure."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: rod builders epoxy glue"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "Mud Hole: epoxy finish mixing, applying and curing"
            },
            {
              "type": "p",
              "text": "ProKöte instructions (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Products named are examples, not endorsements."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "where-should-a-spiral-wrap-transition-finish",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Where a spiral guide transition finishes",
      "seoTitle": "Where Should a Spiral Wrap Transition End? | K-Labs Studio",
      "summary": "At the first guide that lines up with the underside guides. Set it with the line loaded: the line should reach the underside without touching the blank.",
      "metaDescription": "Where a progressive spiral transition should finish, finding the first underside guide with the line loaded, and how the Simple Spiral avoids the question.",
      "aliases": [
        "Where should a spiral wrap transition finish?",
        "a spiral wrap transition finish",
        "spiral transition guides",
        "how many transition guides spiral wrap",
        "end of spiral transition"
      ],
      "tags": [
        "spiral",
        "casting",
        "guides"
      ],
      "source": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF) (https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-is-a-spiral-wrapped-casting-rod",
        "how-should-i-number-guides-in-a-spiral-layout",
        "why-does-line-touch-the-blank-in-a-spiral-layout",
        "how-do-i-choose-left-or-right-spiral-orientation"
      ],
      "sections": [
        {
          "heading": "The end of the transition",
          "blocks": [
            {
              "type": "p",
              "text": "On a progressive spiral, the transition is the group of guides turned part-way round the blank between the butt guide on top and the guides underneath. It finishes at the first guide that sits in line with the underside guides. That position is not a fixed distance or a fixed number of guides; it depends on the blank, the reel and how the line runs when the rod is loaded."
            }
          ]
        },
        {
          "heading": "Finding it on the rod",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Tape the butt guide on top and the running guides underneath at the positions from your static check.",
                "Tape the transition guides at your starting angles, for example 60° and 120° from the top, viewed from the butt.",
                "Thread line from the reel through the guides and bend the blank as in the static check.",
                "Watch the line between each pair of guides. It should run into each ring without pressing on the side of the frame and without touching the blank.",
                "Unload the blank, adjust the angle of one transition guide, then reload and look again. The first guide at which the line already runs straight to the next underside guide is the end of the transition."
              ]
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            }
          ]
        },
        {
          "heading": "The Simple Spiral has no transition guides",
          "blocks": [
            {
              "type": "p",
              "text": "Kirkman’s Simple Spiral removes the question: every guide past the butt guide is turned straight to the underside, and the line crosses from top to underside on its own between the first two guides, with no part-turned guides in between. If the line touches the blank between the first two guides, he adds an optional low rub guide at about 90°, roughly halfway between them, or protects the spot with a thread wrap. That side guide is not a transition guide and does not change the spacing. The spiral-wrapped casting rod page compares the two layouts with a diagram."
            }
          ]
        },
        {
          "heading": "Record the result",
          "blocks": [
            {
              "type": "p",
              "text": "Write down the position and angle of every transition guide and the first underside guide, with the viewing direction. Why line touches the blank in a spiral layout covers the faults you may see, and how to number guides in a spiral layout gives a recording table."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-do-decorative-wraps-wander-off-alignment",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why decorative rod wraps drift off alignment",
      "seoTitle": "Why Diamond and Cross Wraps Go Out of Line | K-Labs Studio",
      "summary": "A constant offset means the start or the marks were wrong; drift that grows means spacing, tension or taper. Check the first crossing, then the marks.",
      "metaDescription": "Why diamond and cross wraps drift out of alignment: constant offset vs growing drift, bad marks, taper and tension, and how to find and correct the cause.",
      "aliases": [
        "Why do decorative wraps wander off alignment?",
        "diamond wrap out of line",
        "cross wrap crossings not lining up",
        "butt wrap alignment",
        "decorative wrap drift"
      ],
      "tags": [
        "thread",
        "decorative wraps",
        "troubleshooting"
      ],
      "source": "Rod Builders glossary: cross wrap, diamond wrap, chevron (https://rodbuilding.org/glossary) | Mud Hole: CRB butt wrap alignment tool (https://mudhole.com/products/crb-butt-wrap-alignment-tool). Checked 27 Dec 2026. K-Labs Thread Design Studio method notes.",
      "related": [
        "diamond-cross-wrap-layout",
        "how-do-i-verify-a-printed-wrap-template-is-to-scale",
        "how-tight-should-rod-wrapping-thread-be",
        "why-do-thread-wraps-have-gaps"
      ],
      "sections": [
        {
          "heading": "Two kinds of misalignment",
          "blocks": [
            {
              "type": "p",
              "text": "A diamond or cross wrap is built from threads that spiral up and back along the blank, crossing on a set of marks. When the crossings miss the marks, look at how they miss. A constant offset, the same at every crossing, means something was wrong from the start. Drift that grows along the wrap means something is accumulating, turn by turn."
            },
            {
              "type": "table",
              "caption": "Reading the misalignment",
              "columns": [
                "Pattern",
                "Usual cause",
                "Check"
              ],
              "rows": [
                [
                  "Every crossing offset by the same amount",
                  "Started from the wrong mark or on the wrong line",
                  "The start position and which line it is on"
                ],
                [
                  "Offset that grows towards one end",
                  "Spacing marks not evenly spaced, or a template not to scale",
                  "Measure the marks; check the template scale"
                ],
                [
                  "Crossings narrow towards the tip",
                  "The blank tapers, so each turn covers less distance round it",
                  "Expect it on a long wrap; keep wraps short or adjust the marks"
                ],
                [
                  "Crossings wander irregularly",
                  "Tension changing, or thread slipping at the turn-arounds",
                  "Tension and the turn-around tape"
                ],
                [
                  "One side of the diamond wider than the other",
                  "Reference lines not exactly opposite each other",
                  "Re-measure the two lines round the blank"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Check the reference lines",
          "blocks": [
            {
              "type": "p",
              "text": "Most diamond layouts use two reference lines along the blank, exactly opposite each other, with marks on one line falling halfway between the marks on the other. In Thread Design Studio these are labelled line A, at 0°, and line C, at 180°. If the lines are not exactly opposite, every crossing on one side will be displaced. A common way to find them is to wrap a strip of tape once round the blank, measure it, and mark the halfway point."
            },
            {
              "type": "p",
              "text": "Tools exist for this job. Mud Hole sells the CRB butt wrap alignment tool for aligning wrap crosses on any axis."
            }
          ]
        },
        {
          "heading": "Fixing it",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Find the first crossing that misses its mark. Everything before it is usually sound, but check those crossings too before you rewrap from there.",
                "If the first crossing of the wrap misses, unwind to the start and check the start mark and line.",
                "If the miss begins part-way, measure the marks there; one may have been placed wrongly.",
                "Check that the thread tension is the same for every pass and that the thread is not slipping where it turns round.",
                "Rewrap from the last good crossing, holding the thread on each mark as it crosses."
              ]
            },
            {
              "type": "p",
              "text": "If you print a template, check it is to scale before you mark the blank; see how to verify a printed wrap template is to scale. The diamond wrap layout page explains the layout itself."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Rod Builders glossary: cross wrap, diamond wrap, chevron"
            },
            {
              "type": "p",
              "text": "Mud Hole: CRB butt wrap alignment tool"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-diagnose-an-unexplained-line-break",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Diagnosing a break in fishing line",
      "seoTitle": "Why Did My Fishing Line Break? Diagnosis Guide | K-Labs Studio",
      "summary": "Look at the broken end. A curled end points to the knot, a frayed or cut end to abrasion, often a damaged guide ring. Then check every ring with a cotton bud.",
      "metaDescription": "Why fishing line breaks unexpectedly: reading the broken end, knot, abrasion and guide-ring causes, the cotton bud ring test, and when the rod needs a repair.",
      "aliases": [
        "How do I diagnose an unexplained line break?",
        "why did my line break",
        "braid keeps breaking",
        "line breaking at guide",
        "cracked guide cutting line"
      ],
      "tags": [
        "troubleshooting",
        "line",
        "guides"
      ],
      "source": "Shimano / PowerPro: post-trip care for braided line (https://fishshop.shimano.com/blogs/powerpro/post-trip-care-and-maintenance-for-braided-line). Checked 27 Dec 2026.",
      "related": [
        "why-do-guides-crack-or-lose-inserts",
        "can-i-replace-a-damaged-guide-ring",
        "how-do-i-select-guides-for-braid-and-leader-knots",
        "how-do-i-inspect-a-custom-rod-before-a-fishing-trip"
      ],
      "sections": [
        {
          "heading": "Read the broken end",
          "blocks": [
            {
              "type": "table",
              "caption": "Clues from the break",
              "columns": [
                "What you see",
                "Likely cause",
                "Next step"
              ],
              "rows": [
                [
                  "A curly or pigtailed end at the knot",
                  "The knot slipped or was poorly tied",
                  "Retie, wet the knot, and test it"
                ],
                [
                  "Fraying or fuzz just before the break",
                  "Abrasion on structure, teeth or a damaged ring",
                  "Check the rings, then the fishing location"
                ],
                [
                  "A clean cut",
                  "A sharp edge: a chipped ring, a reel part or teeth",
                  "Check every ring and the reel’s line path"
                ],
                [
                  "Repeated breaks near the same length from the end",
                  "Possibly a damaged ring, a reel part or where the line meets structure. Line moves through the guides, so the length alone does not identify one ring",
                  "Check every ring and the reel’s line path"
                ],
                [
                  "No clear clue",
                  "Overload, or an old line",
                  "Check the drag and replace old line"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "The ring test",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Push a cotton bud, or a scrap of nylon stocking, through each guide ring and the tip-top, and rotate it.",
                "A snag or caught fibres show a crack, chip or rough spot.",
                "Look at each ring under a bright light and a magnifier, and check the insert has not moved in its frame."
              ]
            },
            {
              "type": "caution",
              "text": "Stop using a rod with a damaged ring. It will cut line again, especially braid. Replacing it is covered in can a damaged guide ring be replaced."
            }
          ]
        },
        {
          "heading": "Line and knots",
          "blocks": [
            {
              "type": "p",
              "text": "PowerPro advises checking the first 20–30 feet of braid after each trip for frays, flat or shiny spots, nicks and colour loss, and cutting back and retying if any of these appear. If the leader knot is catching in the guides on the cast, see choosing guides for braid and leader knots. Ring damage and its causes are covered in why guides crack or lose inserts, and a full pre-trip check in inspecting a custom rod before a fishing trip."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Shimano / PowerPro: post-trip care for braided line"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-causes-line-slap-during-a-cast",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What line slap looks like during a cast",
      "seoTitle": "Line Slap on a Spinning Rod: Causes and Fixes | K-Labs Studio",
      "summary": "The spiral of line off a spinning spool hits the blank before the first guide gathers it. That guide is usually too low, too small or too close.",
      "metaDescription": "What causes line slap on a spinning rod, how to confirm it, and the fixes: first-guide height, size and distance, and a gentler choke, following Fuji’s methods.",
      "aliases": [
        "What causes line slap during a cast?",
        "line slap spinning rod",
        "line hitting the blank when casting",
        "line slap fix",
        "slapping noise when casting"
      ],
      "tags": [
        "troubleshooting",
        "casting",
        "spinning"
      ],
      "source": "Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf). Checked 27 Dec 2026. Diagram: K-Labs schematic after Fuji.",
      "related": [
        "where-should-the-stripper-guide-sit-on-a-spinning-rod",
        "what-is-a-choke-point-in-spinning-guide-layouts",
        "how-does-reel-size-influence-spinning-guide-placement",
        "why-does-my-rod-cast-poorly-despite-premium-components"
      ],
      "sections": [
        {
          "heading": "What is happening",
          "blocks": [
            {
              "type": "p",
              "text": "Line leaves a spinning spool in a wide spiral. Between the spool and the first guide, that spiral can strike the blank, with a slapping noise, lost distance and sometimes tangles. Fuji designed the very tall butt guide of its KR concept to avoid line slap, and the procedure that places it starts from the reel’s centre line."
            },
            {
              "type": "figure",
              "src": "/assets/knowledge/kr-spinning-butt-guide.svg",
              "alt": "Side view of a spinning rod with the reel below. A dashed line extends the reel’s centre line up towards the blank. It runs through the butt guide’s ring and touches the inside of the ring on the side nearest the blank; a ghost guide nearer the reel sits too low.",
              "caption": "Fuji’s KR method places the butt guide where the reel’s centre line, running through the ring, touches the inside of the ring on the side nearest the blank. A guide too close to the reel sits low in the line’s path.",
              "width": 720,
              "height": 400
            }
          ]
        },
        {
          "heading": "Confirming it",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Listen: a slap or rattle at the moment of release, near the handle.",
                "Look: after a few casts, scuffs or a dull band on the blank between the reel and the first guide.",
                "Watch: in slow-motion phone video from beside the reel, the coils strike the blank before entering the first ring."
              ]
            },
            {
              "type": "p",
              "text": "A noise further up the rod, or a knot catching, is a different problem; see the casting fault finder in why premium components can still cast poorly."
            }
          ]
        },
        {
          "heading": "Causes and fixes",
          "blocks": [
            {
              "type": "table",
              "caption": "Line slap causes and fixes",
              "columns": [
                "Cause",
                "Fix"
              ],
              "rows": [
                [
                  "First guide too close to the reel",
                  "Move it towards the tip, in small steps, until the reel’s centre line touches the inside of its ring on the side nearest the blank (KR concept)"
                ],
                [
                  "First guide frame too low for its position",
                  "Use a taller frame of the same family, then re-find its position: a taller frame meets the sloping centre line closer to the reel"
                ],
                [
                  "First ring too small for the spool",
                  "Use a larger first ring, then check the reduction guides after it"
                ],
                [
                  "Choking the line too abruptly",
                  "Spread the reduction over more distance; Fuji warns a too-rapid choke costs distance and causes tangles"
                ],
                [
                  "A larger reel than the rod was laid out for",
                  "Re-set the first guide for that reel; see how reel size affects spinning guide placement"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Fuji also warns the other way: a butt guide too far from the reel can reduce casting control, rod power and hooking power. On a finished rod, each fix means removing and rewrapping a guide, so confirm the cause first; on a new build, make the change at the taped, static-check stage."
            },
            {
              "type": "caution",
              "text": "Cast only once the finish and adhesives have fully cured to the product label, every guide is wrapped and the tip-top is secure. Use a hookless practice weight within the rod’s rating, start with gentle casts, and wear eye protection. Choose an open area clear of people, with no overhead power lines in any direction you might cast: carbon fibre conducts electricity."
            }
          ]
        },
        {
          "heading": "Where to read more",
          "blocks": [
            {
              "type": "p",
              "text": "The full first-guide method is on the stripper guide page, and the reduction on the choke point page. If your reel is larger than the one the rod was built for, see how reel size affects spinning guide placement."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The diagram is a K-Labs schematic after Fuji’s 2023 reference specifications."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-do-guides-crack-or-lose-inserts",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why rod guide rings crack or come loose",
      "seoTitle": "Why Rod Guide Inserts Crack or Fall Out | K-Labs Studio",
      "summary": "A knock is a common cause of a cracked or lost guide ring: car doors, racks, sinkers or a lure. Check every ring, then replace the damaged guide.",
      "metaDescription": "Why fishing rod guide inserts crack, chip or fall out, how to find a damaged ring before it cuts your line, and why the usual repair is a whole new guide.",
      "aliases": [
        "Why do guides crack or lose inserts?",
        "guides crack or lose inserts",
        "cracked guide insert",
        "guide insert fell out",
        "chipped rod guide ring"
      ],
      "tags": [
        "troubleshooting",
        "guides",
        "repairs"
      ],
      "source": "Scott Fly Rods: care and maintenance | Shimano Canada FAQ | Fuji: how to read product codes | K-Labs complete guide, ch. 10 (final inspection). Checked 27 Dec 2026.",
      "related": [
        "can-i-replace-a-damaged-guide-ring",
        "how-do-i-diagnose-an-unexplained-line-break",
        "why-does-thread-finish-crack-near-a-guide-foot",
        "how-do-i-inspect-a-custom-rod-before-a-fishing-trip"
      ],
      "sections": [
        {
          "heading": "Impact is a common cause",
          "blocks": [
            {
              "type": "p",
              "text": "Guide rings are ceramic or similar hard materials held in a metal frame. They are very smooth and hard, but brittle, so a sharp knock can crack, chip or dislodge one even when the frame looks fine. Knocks are a common cause, not the only one; a ring can also loosen when its bond to the frame fails. Scott lists car doors, windows, ceiling fans and pets among the most common causes of broken rods, and warns against hitting the rod with sinkers, weighted flies or rocks. The same knocks can damage guides."
            },
            {
              "type": "table",
              "caption": "Guide damage and what it usually means",
              "columns": [
                "What you find",
                "Likely cause",
                "Action"
              ],
              "rows": [
                [
                  "Chip on the ring face",
                  "Impact from a lure, sinker or hard surface",
                  "Stop using the guide; replace it"
                ],
                [
                  "Hairline crack",
                  "Impact, or a frame bent and straightened",
                  "Replace the guide"
                ],
                [
                  "Ring missing, frame intact",
                  "Impact, or the ring’s bond to the frame failed",
                  "Replace the guide"
                ],
                [
                  "Frame bent, ring intact",
                  "Rod stepped on, trapped or knocked",
                  "Replace; bending it back can crack the ring"
                ],
                [
                  "Groove in the ring or frame",
                  "Wear, usually from braid over a damaged or soft ring",
                  "Replace, and check the line"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Finding a damaged ring",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Look at every ring, including the tip-top, under good light and with a magnifier, turning the rod so you see the inside face from both sides.",
                "Draw a cotton bud gently through each ring. Fibres that catch point to a chip or crack at the surface.",
                "Pull a length of fine line, or a strand of nylon stocking, through each ring at an angle and feel for any catch.",
                "Press each ring gently with the wooden end of a cotton bud, not a fingertip, because a cracked ring can cut; a ring that moves in its frame has lost its bond.",
                "Check the line for abrasion or a white, frayed section, which often appears just past a damaged guide."
              ]
            },
            {
              "type": "p",
              "text": "These checks find damage that breaks the surface. They do not reliably find a fine crack that has not opened yet, so a guide that took a known hard knock is worth replacing even if it passes. Unexplained line breaks are covered in how to diagnose an unexplained line break."
            },
            {
              "type": "caution",
              "text": "Stop fishing a rod with a damaged guide. A chipped ring can cut braid and nylon quickly, and a guide that fails under load can let the line contact the blank."
            }
          ]
        },
        {
          "heading": "Repair or replace",
          "blocks": [
            {
              "type": "p",
              "text": "For most modern guides the practical repair is a new guide of the same model, wrapped on in place of the old one. The ring and frame are made as one assembly; Shimano, for example, does not repair guides in house, and on a few series it sends a replacement guide for local fitting. Fuji’s product codes identify the frame, ring material and size separately, which is what you need to order the right replacement. Can a damaged guide ring be replaced explains the decision and the steps."
            },
            {
              "type": "p",
              "text": "If a ring cracked without any knock, keep the guide and the rod details. Several guides failing on one rod with no known impact is worth raising with the rod or guide supplier."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Scott Fly Rods: care and maintenance (via Flyfish Europe)"
            },
            {
              "type": "p",
              "text": "Shimano Canada: FAQ (guide repairs)"
            },
            {
              "type": "p",
              "text": "Fuji: how to read product codes"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-does-my-reel-loosen-in-the-seat",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why a reel loosens in its seat",
      "seoTitle": "Reel Loose in Reel Seat: Causes and Fixes | K-Labs Studio",
      "summary": "Find which part moves: the reel foot in the hoods, the locking nut, or the whole seat on the blank. Each has a different cause and fix.",
      "metaDescription": "Why a reel loosens in its seat: diagnosing the reel foot, the hood and locking nut, or the seat body, with the fix for each and when it is a repair job.",
      "aliases": [
        "Why does my reel loosen in the seat?",
        "reel loose in reel seat",
        "reel seat keeps loosening",
        "reel foot moving",
        "reel seat lock nut",
        "loose reel seat"
      ],
      "tags": [
        "reel-seats",
        "troubleshooting",
        "repairs"
      ],
      "source": "Fuji: DPS spinning pipe seat specifications (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-prevent-a-reel-seat-from-rotating",
        "how-do-i-choose-the-correct-reel-seat-size",
        "can-i-reuse-a-reel-seat-after-removal",
        "should-i-use-an-exposed-blank-reel-seat"
      ],
      "sections": [
        {
          "heading": "Find what is moving",
          "blocks": [
            {
              "type": "p",
              "text": "With the reel locked in, hold the rod still and try to move the reel by hand. Watch three places: the reel foot inside the hoods, the locking nut on its thread, and the seat body against the grip or blank."
            },
            {
              "type": "table",
              "caption": "Three places a reel can loosen",
              "columns": [
                "What moves",
                "Usual cause",
                "Fix"
              ],
              "rows": [
                [
                  "Reel foot moves inside the hoods",
                  "Foot too thin, short or a different shape from what the seat was chosen for",
                  "Try the reel in another seat model before blaming the seat. Do not shim a reel that will not lock: a shimmed foot can slip under load"
                ],
                [
                  "Locking nut backs off",
                  "No lock nut, a worn thread, or salt and grit in the thread",
                  "Clean and inspect the thread; a seat with a lock nut resists backing off, so check whether your exact seat model has one"
                ],
                [
                  "Whole seat turns or slides",
                  "The bond between seat, arbor and blank has failed",
                  "A repair: see preventing a reel seat from rotating"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Locking nuts",
          "blocks": [
            {
              "type": "p",
              "text": "Some seats, including Fuji DPS versions with a lock nut, have a separate lock nut behind the main hood nut; tightening it against the hood nut stops the hood working loose. Not every version has one, so check the exact part number. If your seat has one, check it is tightened after the reel is locked. Fuji notes that some reel foot shapes will not fit some seats, so a reel that never locks firmly may simply be the wrong pairing."
            },
            {
              "type": "caution",
              "text": "Do not glue a reel or hood in place. If the nut will not hold, clean and inspect the thread and the hood; a cracked hood or stripped thread means a replacement seat."
            }
          ]
        },
        {
          "heading": "When it is the seat itself",
          "blocks": [
            {
              "type": "p",
              "text": "If the whole seat turns, the bond has failed and the handle needs repair; causes and prevention are covered in preventing a reel seat from rotating, and reusing hardware in whether an old reel seat can be reused. Seat size and reel fit are in choosing the correct reel seat size."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: DPS spinning pipe seat specifications (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-does-my-rod-cast-poorly-despite-premium-components",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why premium rod components can still cast poorly",
      "seoTitle": "Why Does My Rod Cast Poorly? Casting Fault Finder | K-Labs Studio",
      "summary": "Good parts in the wrong layout, or with the wrong lure, reel setting or line, still cast badly. Match the symptom to its usual cause before changing parts.",
      "metaDescription": "Why a rod with premium guides still casts badly: overruns, short casts, knots catching, line slap and wind knots, each matched to its cause and fix.",
      "aliases": [
        "Why does my rod cast poorly despite premium components?",
        "my rod cast poorly despite premium components",
        "rod casts badly",
        "new rod not casting far",
        "custom rod casting problems"
      ],
      "tags": [
        "troubleshooting",
        "casting",
        "performance"
      ],
      "source": "Fuji: 2023 reference guide specifications | Shimano: Curado DC 150A. Checked 27 Dec 2026.",
      "related": [
        "how-do-i-check-casting-performance-after-a-build",
        "what-causes-line-slap-during-a-cast",
        "what-does-a-rod-s-casting-weight-rating-tell-me",
        "how-do-i-select-guides-for-braid-and-leader-knots"
      ],
      "sections": [
        {
          "heading": "Components work as a system",
          "blocks": [
            {
              "type": "p",
              "text": "A rod casts well when the lure weight suits the blank, the reel is set for the line and lure, and the guides are laid out for that reel. Premium guides cannot make up for a layout that chokes the line too early, a lure outside the blank’s rating or a reel brake set for different conditions. Find the symptom first, then the cause."
            }
          ]
        },
        {
          "heading": "Symptom index",
          "blocks": [
            {
              "type": "table",
              "caption": "Casting symptoms and where to look",
              "columns": [
                "Symptom",
                "Usual cause",
                "Read"
              ],
              "rows": [
                [
                  "Overrun or backlash on a casting reel",
                  "Brake or spool tension set for different conditions",
                  "Your reel maker’s settings guide"
                ],
                [
                  "Short casts with a light lure",
                  "Lure below the blank’s rated range, so it may load the blank poorly",
                  "Casting weight ratings"
                ],
                [
                  "Short casts and tangles on a spinning rod",
                  "First guides too close to the reel, or reducing too quickly",
                  "Line slap during a cast"
                ],
                [
                  "Leader knot catching",
                  "Running guides or tip-top too small for the knot",
                  "Guides for braid and leader knots"
                ],
                [
                  "Line slapping the blank",
                  "First guide too low, too small or too close",
                  "Line slap during a cast"
                ],
                [
                  "Line touching the blank under load",
                  "A span between guides is too long",
                  "Static guide testing"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "What Fuji says about layout faults",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s 2023 reference sheets link several of these symptoms to the first guides. For its KR spinning layout it says a butt guide too close to the reel can cost distance and cause casting tangles, while one too far away can reduce casting control, rod power and hooking power. It also warns that reducing the line too abruptly through the reduction guides reduces distance and causes tangles, so the guides should suit the lure, line and rod action."
            }
          ]
        },
        {
          "heading": "Isolate one change at a time",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Set the reel to its maker’s recommended starting point for your line and lure. Shimano’s Curado DC documentation, for example, gives different brake modes for different conditions and line types.",
                "Cast a lure in the middle of the blank’s rated range, in calm conditions, and note the symptom.",
                "Change one thing: the lure weight, or the reel setting, or the line.",
                "Only when the symptom stays with a correctly set reel and a suitable lure, look at the guide layout.",
                "Check the layout against the layout procedure for the reel type, then do a static check."
              ]
            },
            {
              "type": "p",
              "text": "Line slap is covered in what causes line slap during a cast, and the full post-build check in how to check casting performance after a build. Lure ratings are explained in what a rod’s casting weight rating tells you, and knot clearance in guides for braid and leader knots."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Shimano: Curado DC 150A"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-approach-guide-spacing-for-a-multi-piece-surf-rod",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Laying out guides on a multi-piece surf rod",
      "summary": "Plot the actual joint positions and reel reference before adapting a surf guide chart to the assembled blank.",
      "aliases": [
        "How do I approach guide spacing for a multi-piece surf rod?",
        "approach guide spacing for a multi-piece surf rod",
        "How to approach guide spacing for a multi-piece surf rod"
      ],
      "tags": [
        "casting",
        "lines",
        "reel",
        "matching"
      ],
      "source": "St. Croix Rod, Seage specifications (https://stcroixrods.com/collections/surf/products/seage-surf) | Fuji Kogyo, 2023 reference guide specifications (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | K-Labs surf guide count discussion (https://klabs.co.nz/surf-rod-guide-count-spacing/) | K-Labs progressive spacing guide (https://klabs.co.nz/progressive-guide-spacing-explained/) | CTS: S7 surf blanks, equal and unequal section splits (https://ctsfishing.com/product/cts-s7-surf/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-determine-guide-spacing-on-a-spinning-rod",
        "how-should-i-measure-guide-positions",
        "how-does-reel-size-influence-spinning-guide-placement",
        "how-do-i-select-guides-for-braid-and-leader-knots"
      ],
      "sections": [
        {
          "heading": "Mark the joints on the same drawing",
          "blocks": [
            {
              "type": "p",
              "text": "Lay out the rod in its assembled configuration and mark where each section meets the next. Use one distance reference for the joint marks and guide stations. St. Croix’s Seage model table illustrates why the model matters: rods with the same overall length and piece count can have different section splits."
            }
          ]
        },
        {
          "heading": "Overlay a matching starting layout",
          "blocks": [
            {
              "type": "p",
              "text": "Choose a guide reference for the reel type and rod family, then draw the guide feet as well as the ring positions near each joint. A ring centre can appear clear on a chart while the footprint of your selected frame reaches the joint area. Check where the pieces separate before keeping that station."
            }
          ]
        },
        {
          "heading": "Keep track of the neighbouring stations",
          "blocks": [
            {
              "type": "p",
              "text": "If a frame and joint compete for space, identify the affected guide and review its neighbouring gaps and ring positions as a group. Record the position you actually settled on against the assembled blank. That makes the chart usable when a section is replaced or a guide is reordered."
            }
          ]
        },
        {
          "heading": "Compare two candidate running layouts",
          "blocks": [
            {
              "type": "p",
              "text": "Start with the assembled rod, intended reel and leader knot. Tape on the baseline running guides, then compare a second layout where the line runs closest to the blank or changes direction abruptly. Check the whole line path under controlled load, including either side of each ferrule. Preserve access for seating, separating and inspecting the joints."
            },
            {
              "type": "p",
              "text": "Record both layouts before making a controlled casting comparison. The K-Labs surf guide count discussion and K-Labs progressive spacing guide provide starting points for the comparison."
            }
          ]
        },
        {
          "heading": "A worked station conflict",
          "blocks": [
            {
              "type": "p",
              "text": "The join’s position depends on the blank, not only its length. CTS offers its S7 surf blanks at 12 and 13 ft in equal or unequal section splits, so the join of two 13 ft rods can fall in different places."
            },
            {
              "type": "figure",
              "src": "/assets/knowledge/guide-near-join.svg",
              "alt": "A guide wrap ending 2 mm short of the end of the female section, and the same guide moved towards the tip leaving clear blank before the join.",
              "caption": "A chart position can put a wrap right against the join. Move the guide and leave room to grip, seat and inspect the join.",
              "width": 720,
              "height": 300
            },
            {
              "type": "table",
              "caption": "Worked example, illustrative figures, measured from the tip",
              "columns": [
                "Item",
                "Position"
              ],
              "rows": [
                [
                  "Chart position of guide 6, ring centre",
                  "1,950 mm"
                ],
                [
                  "Rear end of its foot wrap",
                  "1,978 mm"
                ],
                [
                  "End of the female section",
                  "1,980 mm"
                ],
                [
                  "Result",
                  "Only 2 mm of bare blank before the join: too close"
                ],
                [
                  "Fix",
                  "Move guide 6 to 1,915 mm, leaving about 37 mm of bare blank before the join in this example, then recheck the spans to guides 5 and 7 in a static check. The room needed depends on the joint and how you grip it; 37 mm is not a standard"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CTS: S7 surf blanks, equal and unequal section splits"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "Guide Spacing on a Two-Piece Surf Rod | K-Labs Studio",
      "metaDescription": "Laying out guides on a multi-piece surf rod: where the join falls, equal and unequal splits, keeping wraps clear of the join, and a worked station conflict.",
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-compare-fast-and-moderate-action-blanks",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Comparing fast and moderate rod blanks",
      "seoTitle": "Fast vs Moderate Action Rod Blanks Compared | K-Labs Studio",
      "summary": "A fast blank bends mostly near the tip, a moderate one further down. By convention fast is chosen for single hooks and firm sets, moderate for trebles.",
      "metaDescription": "Fast vs moderate action rod blanks: where each bends, with a diagram, which lures and hooks each suits, and why action labels cannot be compared across brands.",
      "aliases": [
        "How do I compare fast and moderate action blanks?",
        "fast vs moderate action",
        "rod action explained",
        "fast action rod for softbaits",
        "moderate action crankbait rod"
      ],
      "tags": [
        "blanks",
        "action",
        "selection"
      ],
      "source": "Shimano Canada: FAQ, rod action and reel rinsing (https://fishshopcanada.shimano.com/pages/shimano-faq) | CTS: Air blank series, models, lengths and pieces (https://ctsfishing.com/product/cts-air/) | CTS: TurboTaper (https://ctsfishing.com/turbotaper/). Checked 27 Dec 2026.",
      "related": [
        "what-is-the-difference-between-rod-power-and-action",
        "what-does-blank-recovery-speed-mean",
        "how-do-i-choose-a-rod-blank-for-a-particular-lure",
        "comparing-solid-and-tubular-carbon-blanks"
      ],
      "sections": [
        {
          "heading": "Where the blank bends",
          "blocks": [
            {
              "type": "p",
              "text": "Shimano defines action as where a rod flexes during the cast and retrieve: an extra-fast rod flexes closest to the tip, and as the action moves through fast towards medium, the flex moves down the blank towards the butt."
            },
            {
              "type": "figure",
              "src": "/assets/knowledge/blank-action-curves.svg",
              "alt": "Two blanks bent to the same tip deflection. The fast blank stays nearly straight and bends in the tip third; the moderate blank bends progressively from the middle third.",
              "caption": "At the same tip deflection, a fast blank bends mostly in its tip third; a moderate blank bends further down. Illustration, not measured curves.",
              "width": 720,
              "height": 360
            }
          ]
        },
        {
          "heading": "What each suits",
          "blocks": [
            {
              "type": "table",
              "caption": "Fast and moderate, typical applications",
              "columns": [
                "",
                "Fast",
                "Moderate"
              ],
              "rows": [
                [
                  "Hooks",
                  "Single hooks that need a firm set, such as jig heads with soft plastics",
                  "Trebles, which hold better with a softer bend"
                ],
                [
                  "Lures",
                  "Softbaits, jigs, lures worked with the rod tip",
                  "Crankbaits, lobbed baits and lures that need a slower load"
                ],
                [
                  "Feel",
                  "Crisp, quick to transmit bites",
                  "Forgiving, absorbs lunges"
                ],
                [
                  "Casting",
                  "Quick, accurate casts with the right weight",
                  "Smooth loading, kinder to soft natural baits"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "These are conventions, not rules, and many anglers choose differently. Power, which is how much load it takes to bend the blank, is a separate rating; see rod power versus action."
            }
          ]
        },
        {
          "heading": "Comparing across brands",
          "blocks": [
            {
              "type": "p",
              "text": "Makers’ action labels are their own, so one maker’s fast can be another’s moderate-fast. The Common Cents System measures action as an angle under a standard load, which does allow comparison across makers where it is published; see rod power versus action. CTS, for example, describes its Air series by tip power, butt power and load profile rather than one action label. Compare blanks of the same maker and series where you can, and flex them side by side when you cannot. Recovery is covered in what blank recovery speed describes, and matching a blank to a lure in choosing a rod blank for a particular lure."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Shimano Canada: FAQ, rod action and reel rinsing"
            },
            {
              "type": "p",
              "text": "CTS: Air blank series, models, lengths and pieces"
            },
            {
              "type": "p",
              "text": "CTS: TurboTaper"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The diagram is a K-Labs illustration."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-decide-whether-a-blank-suits-braid",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Checking whether a rod blank suits braid",
      "seoTitle": "Can I Use Braid on My Rod Blank? What to Check | K-Labs Studio",
      "summary": "Most modern carbon blanks are fished with braid. Check how the line rating was set, the shock braid passes on, and the guides and leader knot.",
      "metaDescription": "Does a rod blank suit braid? How mono-based line ratings translate to braid, why low stretch matters, guide rings, leader knots, and what to ask the maker.",
      "aliases": [
        "How do I decide whether a blank suits braid?",
        "can I use braid on my rod",
        "braid on a fibreglass rod",
        "line rating for braid",
        "braid line rating conversion"
      ],
      "tags": [
        "blanks",
        "line",
        "braid"
      ],
      "source": "Lamiglas: line rating, power and lure rating explained (https://www.lamiglas.com/pages/rod-education) | Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | Fuji: how to read product codes, with ring dimension table (Japanese) (https://www.fujitackle.com/fujitackle/productcode/). Checked 27 Dec 2026.",
      "related": [
        "how-does-line-diameter-affect-a-guide-train",
        "how-do-i-select-guides-for-braid-and-leader-knots",
        "what-does-a-rod-s-casting-weight-rating-tell-me",
        "how-do-i-choose-guide-ring-material"
      ],
      "sections": [
        {
          "heading": "The short answer",
          "blocks": [
            {
              "type": "p",
              "text": "Braid is the usual main line on modern carbon spinning and softbait rods, so most blanks built for those uses suit it. The real questions are four: how the blank’s line rating was set, whether its tip can take braid’s lack of stretch, whether the guides suit it, and whether the leader knot passes the guides. Treat a blank as a maker’s design for a line class, not a rating that changes because the line does."
            }
          ]
        },
        {
          "heading": "Translating the line rating",
          "blocks": [
            {
              "type": "p",
              "text": "Lamiglas explains that most rod line ratings are, in effect, mono ratings: the range describes a line diameter based on monofilament. Braid is much thinner for its strength, so a heavier braid gives a similar diameter. Its example is a rod rated 10–20 lb working well with 15–30 lb braid, which it calls a guideline, not a rule. The example is about matching diameter. It does not mean the blank can take the full breaking strain of the heavier braid, so set the drag for the blank, not the line. Other makers may rate differently, so read the exact model’s rating and ask the maker if it is unclear."
            },
            {
              "type": "p",
              "text": "The rating also matters for the leader. Lamiglas points out that a leader much heavier than the rod’s rating can break the rod before the line; within the rating, the line is more likely to break first."
            }
          ]
        },
        {
          "heading": "What braid changes",
          "blocks": [
            {
              "type": "table",
              "caption": "What braid asks of the blank and guides",
              "columns": [
                "Factor",
                "What to check"
              ],
              "rows": [
                [
                  "Little stretch",
                  "Shock goes straight to the tip and to the angler. A very fast, fine tip can be overloaded by a hard strike or hookset; the blank maker can say whether a model is designed for braid"
                ],
                [
                  "Thin line",
                  "Fuji says thin PE braid meets less guide resistance and, on some rods, allows guides closer to the reel; see how line diameter affects a guide train"
                ],
                [
                  "Ring quality",
                  "Braid cuts into a damaged or poor ring quickly. Use hard, smooth rings and check them for chips; see choosing guide ring material"
                ],
                [
                  "Leader knot",
                  "The knot is bulkier than the braid and sets the smallest usable running ring; see choosing guides for braid and leader knots"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "What to record",
          "blocks": [
            {
              "type": "list",
              "items": [
                "The blank model and its line rating as published.",
                "The braid’s stated strength and diameter, from its maker’s label.",
                "The leader strength and the knot used.",
                "The guide ring sizes, especially the smallest running guides and tip-top."
              ]
            },
            {
              "type": "p",
              "text": "More detail is in how line diameter affects a guide train, choosing guide ring material and choosing guides for braid and leader knots. Lure weight, a separate rating, is explained in reading a rod’s casting-weight rating."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Lamiglas: line rating, power and lure rating explained"
            },
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: how to read product codes, with ring dimension table (Japanese)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-inspect-a-new-blank-before-building",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Inspecting a new fishing rod blank at intake",
      "seoTitle": "How to Inspect a New Rod Blank Before Building | K-Labs Studio",
      "summary": "Before gluing anything, check the label against the order, the length, join fit, straightness, tip diameter for the tip-top, and damage.",
      "metaDescription": "How to inspect a new rod blank before building: label and order, length, join fit and gap, straightness, tip diameter, damage, and when to contact the maker.",
      "aliases": [
        "How do I inspect a new blank before building?",
        "inspect rod blank",
        "new blank checks",
        "rod blank defects",
        "check blank straightness"
      ],
      "tags": [
        "blanks",
        "inspection",
        "intake"
      ],
      "source": "CTS: Sensor Fit joins, fit gap and care (https://ctsfishing.com/sensor-fit/) | CTS: rod repairs and warranty support (https://ctsfishing.com/repairs/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-measure-a-blank-s-diameter-accurately",
        "should-guides-follow-the-blank-s-spine",
        "how-do-i-select-a-tip-top-guide",
        "why-does-a-ferrule-joint-loosen-during-fishing"
      ],
      "sections": [
        {
          "heading": "Intake checks",
          "blocks": [
            {
              "type": "table",
              "caption": "New blank intake",
              "columns": [
                "Check",
                "How",
                "Record"
              ],
              "rows": [
                [
                  "Model",
                  "Compare the label with the order and the maker’s specification",
                  "Model, length, rating and pieces"
                ],
                [
                  "Length",
                  "Measure assembled, butt to tip",
                  "Measured length"
                ],
                [
                  "Joins",
                  "Fit each join firmly and measure the gap left between the sections",
                  "Gap at each join"
                ],
                [
                  "Straightness",
                  "Roll the blank on a flat bench and sight down it",
                  "Any curve and where it sits"
                ],
                [
                  "Tip diameter",
                  "Measure where the tip-top will sit",
                  "Diameter, for the tip-top tube size"
                ],
                [
                  "Butt diameter",
                  "Measure at the butt end",
                  "Diameter, for the butt cap"
                ],
                [
                  "Diameter at the seat station",
                  "Measure at the planned reel seat position",
                  "Diameter, for the seat bore and arbor"
                ],
                [
                  "Damage",
                  "Inspect the whole length in good light",
                  "Photograph any mark before work starts"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Joins",
          "blocks": [
            {
              "type": "p",
              "text": "A spigot or sleeve join should seat firmly without rocking, and most leave a small gap; the right gap depends on the joint design. CTS says its technicians aim for a fit gap of 0.5–1 mm on its Sensor Fit joins, that the gap varies with how hard the sections are pushed together, and it gives methods to open or close the gap. Other makers set their own fit; check theirs."
            }
          ]
        },
        {
          "heading": "If something is wrong",
          "blocks": [
            {
              "type": "p",
              "text": "Contact the seller or maker before you build. Fitting components can affect a warranty: CTS’s warranty excludes damage from modification or customisation, so a defect is easier to resolve on a bare blank. Measuring technique is covered in measuring a blank diameter accurately, straightness and spine in whether rod guides need to follow the blank spine, and the tip-top in choosing a tip-top guide."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 3 of the complete guide: inspect, measure and dry-fit in assembly order."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CTS: Sensor Fit joins, fit gap and care"
            },
            {
              "type": "p",
              "text": "CTS: rod repairs and warranty support"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "should-guides-follow-the-blank-s-spine",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Do rod guides need to follow the blank spine?",
      "seoTitle": "Rod Spine: Do Guides Need to Follow It? | K-Labs Studio",
      "summary": "Builders disagree. Some align the guides with the spine; Kirkman argues it has no practical effect and recommends building on the straightest axis instead.",
      "metaDescription": "Does rod spine matter? The positions builders take, Kirkman’s case for the straightest axis, finding spine and straightness, and what to do when they differ.",
      "aliases": [
        "Should guides follow the blank’s spine?",
        "rod spine",
        "how to find the spine of a rod blank",
        "does rod spine matter",
        "spine vs straightest axis"
      ],
      "tags": [
        "blanks",
        "guides",
        "spine"
      ],
      "source": "Tom Kirkman, RodMaker Magazine: About rod “spine” (PDF) (https://www.rodmakermagazine.com/wp-content/uploads/2024/05/rodspine.pdf) | CTS: Air blank series, model and lure-weight options (https://ctsfishing.com/product/cts-air/). Checked 27 Dec 2026.",
      "related": [
        "what-is-the-difference-between-spinning-and-casting-guide-trains",
        "how-do-i-check-whether-a-guide-train-is-aligned",
        "what-is-a-spiral-wrapped-casting-rod",
        "why-does-a-rod-bend-unevenly"
      ],
      "sections": [
        {
          "heading": "What spine is",
          "blocks": [
            {
              "type": "p",
              "text": "A rolled blank is never perfectly even: one side may be a little thicker, and the blank may not be perfectly straight. So its stiffness differs slightly around its circumference. Flex it by hand and it rolls to a preferred position; that effect is what builders call the spine. A blank can also have a slight curve, and the axis along which it looks straightest is often a different one."
            }
          ]
        },
        {
          "heading": "Where builders stand",
          "blocks": [
            {
              "type": "table",
              "caption": "Common positions on spine",
              "columns": [
                "Position",
                "The reasoning"
              ],
              "rows": [
                [
                  "Guides on the spine, or opposite it",
                  "An old convention: the blank bends in its preferred plane, so it is said to cast more accurately and not twist"
                ],
                [
                  "Guides on the straightest axis",
                  "The rod looks straight in use. Kirkman says this is what nearly all commercial rod companies do"
                ],
                [
                  "It does not matter",
                  "Kirkman’s view: in fishing, the guides’ lever effect turns the rod far more than spine can"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Kirkman, in RodMaker Magazine, calls spine “much ado about nothing”. He argues that under load the guides act as lever arms and turn the rod towards the load whatever the spine, and he cites mechanical casting tests in the early 1980s that found spine had virtually no effect on accuracy, while a blank with a pronounced curve set off the line of the cast did lose some. Builders who still align to spine are not doing harm, and Kirkman says so. Some makers, CTS among them, offer to print spine marks on a blank as an option."
            }
          ]
        },
        {
          "heading": "Finding spine and the straightest axis",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Spine: rest the butt on a padded surface or your palm, hold the tip lightly, press down in the middle and roll the blank. Mark where it settles.",
                "Straightest axis: sight down the blank from the butt, rotating it slowly, and note where any curve is least visible, or where the tip lines up with the butt.",
                "If there is a curve, Kirkman’s advice is to place it so that, in the fishing position, the butt and tip are high and the belly low."
              ]
            }
          ]
        },
        {
          "heading": "When they disagree",
          "blocks": [
            {
              "type": "p",
              "text": "If the spine and the straightest axis are in different places, choose one and record it. Following the maker’s instruction for that model comes first. Without one, the straightest axis gives a rod that looks right and, on Kirkman’s evidence, fishes no worse. Rolling under load on casting rods is a separate issue, largely addressed by the guide layout; see spinning and casting guide trains compared and what a spiral-wrapped casting rod is. Checking the guides line up is in checking rod guide alignment at the bench."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 3 of the complete guide: inspect, measure and dry-fit in assembly order."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Tom Kirkman, RodMaker Magazine: About rod “spine” (PDF)"
            },
            {
              "type": "p",
              "text": "CTS: Air blank series, model and lure-weight options"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-does-blank-recovery-speed-mean",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What rod blank recovery speed describes",
      "seoTitle": "Rod Blank Recovery Speed Explained | K-Labs Studio",
      "summary": "How quickly a bent blank springs back and settles. It depends on how stiffness and mass are spread along it; less tip mass helps, damping calms it.",
      "metaDescription": "What rod blank recovery speed means: how modulus, mass, taper and damping affect it, what makers such as CTS say about their materials, and comparing blanks.",
      "aliases": [
        "What does blank recovery speed mean?",
        "rod recovery speed",
        "blank recovery",
        "fast recovery rod",
        "rod dampening"
      ],
      "tags": [
        "blanks",
        "materials",
        "action"
      ],
      "source": "CTS: materials and fibre systems (https://ctsfishing.com/materials/) | CTS: TurboTaper (https://ctsfishing.com/turbotaper/) | K-Labs: carbon tonnage explained (https://klabs.co.nz/carbon-tonnage-24t-30t-36t-explained-nz/). Checked 27 Dec 2026.",
      "related": [
        "what-is-the-difference-between-graphite-and-fibreglass-blanks",
        "how-do-i-compare-fast-and-moderate-action-blanks",
        "what-is-the-difference-between-rod-power-and-action",
        "comparing-solid-and-tubular-carbon-blanks"
      ],
      "sections": [
        {
          "heading": "Two parts of recovery",
          "blocks": [
            {
              "type": "p",
              "text": "When a cast releases the load, a bent blank springs back towards straight, overshoots a little and vibrates before it settles. Recovery speed is how quickly it returns; damping is how quickly the vibration dies away. A blank that returns fast but keeps vibrating can still throw the line around at the tip."
            },
            {
              "type": "table",
              "caption": "What affects recovery, as a general tendency",
              "columns": [
                "Factor",
                "Effect"
              ],
              "rows": [
                [
                  "Stiffness of the fibre (modulus)",
                  "Stiffer material for the same mass returns faster"
                ],
                [
                  "Mass, especially near the tip",
                  "Less mass to move returns faster; heavy guides and tip-tops slow it"
                ],
                [
                  "Taper",
                  "Sets where stiffness and mass sit along the blank; a faster taper often, but not always, returns sooner"
                ],
                [
                  "Resin and construction",
                  "Affect damping, how quickly the vibration stops"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "How makers describe it",
          "blocks": [
            {
              "type": "p",
              "text": "CTS rates its carbon systems by modulus: HM at 57 msi, IM at 44 msi and HS at 33 msi. It describes IM’s low-resin system as bringing its stiffness-to-weight ratio close to HM, and HS as softer but able to flex further and carry larger loads. Its TurboTaper design is described as speeding up a rod taper with more power in the butt and an agile tip. None of these is a recovery figure, and makers rarely publish one; treat “fast recovery” in a description as a comparison within that maker’s range."
            }
          ]
        },
        {
          "heading": "Comparing blanks yourself",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Hold each blank by the butt, horizontal, and flick the tip down with a finger.",
                "Watch how quickly the tip returns and how many times it swings before stopping.",
                "Compare blanks of similar length and power, with no guides fitted, or with the same guides taped on."
              ]
            },
            {
              "type": "p",
              "text": "This compares blanks; it does not rate them. Mass at the tip from the guides matters too, which is one reason light running guides are used. Materials are compared in graphite versus fibreglass blanks, bend profile in comparing fast and moderate rod blanks, and the terms in rod power versus action. K-Labs’ tonnage article explains how modulus figures are quoted."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CTS: materials and fibre systems"
            },
            {
              "type": "p",
              "text": "CTS: TurboTaper"
            },
            {
              "type": "p",
              "text": "K-Labs: carbon tonnage explained"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "can-spiral-wrapping-reduce-rod-twist-under-load",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Can spiral wrapping reduce rod twist under load?",
      "summary": "Usually, yes. With guides on top a pull can roll the rod over; a spiral moves the running guides underneath, where a downward pull tends to hold it upright.",
      "aliases": [
        "Can spiral wrapping reduce rod twist under load?",
        "can spiral wrapping reduce fishing rod twist under load"
      ],
      "tags": [
        "spiral",
        "wraps",
        "casting",
        "orientations"
      ],
      "source": "OpenStax, University Physics Volume 1, 10.6 Torque (https://openstax.org/books/university-physics-volume-1/pages/10-6-torque) | Tom Kirkman, RodMaker Magazine, Rod Spine (https://www.rodmakermagazine.com/wp-content/uploads/2024/05/rodspine.pdf) | Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF) (https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-is-a-spiral-wrapped-casting-rod",
        "how-do-i-choose-left-or-right-spiral-orientation"
      ],
      "sections": [
        {
          "heading": "The short answer",
          "blocks": [
            {
              "type": "p",
              "text": "Yes. On a casting rod with guides on top, the line pulls from above the blank, so any slight tilt lets the pull roll the rod further over. A spiral wrap moves the running guides underneath, where a tilt is pulled back upright. Kirkman explains the lever-arm effect in RodMaker Magazine, and his Simple Spiral is one widely used layout."
            },
            {
              "type": "figure",
              "src": "/assets/knowledge/spiral-twist-end-on.svg",
              "alt": "End-on views of a tilted blank. With the guide on top, the downward line pull passes beside the centre and rolls the rod further over. With the guide underneath, the same pull swings the rod back upright.",
              "caption": "Seen from the butt: the same downward pull rolls a guide on top further over, but brings a guide underneath back upright.",
              "width": 720,
              "height": 400
            }
          ]
        },
        {
          "heading": "Look at the force across the blank",
          "blocks": [
            {
              "type": "p",
              "text": "Look along the blank from the butt. In that end-on view, the line’s pull on a guide twists the blank if the projected line of action misses the centre of the blank. If the projected force points through the centre, it produces no twisting moment about that axis. Moving the guide around the blank can change the size or direction of the moment."
            }
          ]
        },
        {
          "heading": "Compare the upper and lower positions",
          "blocks": [
            {
              "type": "p",
              "text": "With the working guides above the blank, a sideways displacement can let the line pull the rod farther from its upright position. An underside running train is closer to alignment with a downward pull in the usual fishing orientation. That is the mechanical reason to consider a spiral, rather than an assumption about blank spine."
            }
          ]
        },
        {
          "heading": "Account for the whole layout",
          "blocks": [
            {
              "type": "p",
              "text": "The result depends on where the force acts, the direction of pull and the guide geometry. The first guide and any side guides still contribute their own forces. A spiral layout does not make every possible line pull pass through the blank axis."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "Can Spiral Wrapping Reduce Rod Twist? | K-Labs Studio",
      "metaDescription": "Why a casting rod with guides on top rolls under load, how a spiral wrap stops it, with an end-on diagram of the lever arm, after Kirkman.",
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-choose-left-or-right-spiral-orientation",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing a left or right spiral guide layout",
      "seoTitle": "Left or Right Spiral Wrap: Which Side to Choose | K-Labs Studio",
      "summary": "Either spiral direction works if the transition is right. A common choice follows the reel handle; Kirkman puts a rub guide on the handle side, off the deck.",
      "metaDescription": "Left or right spiral wrap: why either side works, the reel-handle and storage conventions, Kirkman’s rub guide advice, and how to record the side unambiguously.",
      "aliases": [
        "How do I choose left or right spiral orientation?",
        "left or right spiral wrap",
        "which side spiral wrap",
        "spiral wrap direction",
        "spiral wrap left hand reel"
      ],
      "tags": [
        "spiral",
        "casting",
        "guides",
        "spiral wrap direction"
      ],
      "source": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF) (https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-is-a-spiral-wrapped-casting-rod",
        "how-should-i-number-guides-in-a-spiral-layout",
        "why-does-line-touch-the-blank-in-a-spiral-layout",
        "what-is-an-offset-stripper-guide"
      ],
      "sections": [
        {
          "heading": "Either side works",
          "blocks": [
            {
              "type": "p",
              "text": "Mechanically, a spiral wrap works to the left or to the right: the line moves from the top of the blank to the underside either way. Kirkman says of his Simple Spiral that, because there are no transition guides, the line can be rigged to either side with equal results. So the choice comes down to how the rod is fished, carried and stored."
            }
          ]
        },
        {
          "heading": "The usual conventions",
          "blocks": [
            {
              "type": "table",
              "caption": "Things that decide the side",
              "columns": [
                "Consideration",
                "What builders do"
              ],
              "rows": [
                [
                  "Rub guide",
                  "Kirkman suggests the same side as the reel handle, because rods laid on a boat deck usually rest handle side up, keeping pressure off the guide"
                ],
                [
                  "Reel handle side",
                  "Many builders turn the transition towards the handle for the same reason"
                ],
                [
                  "Rod holders and racks",
                  "Check that side guides clear the holder or rack the rod will live in"
                ],
                [
                  "The angler’s habit",
                  "If the angler already owns a spiral rod, match it so the rods behave alike"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "For a progressive transition with several side guides, the same reasoning applies: put the side guides where they are least likely to be knocked or pressed when the rod is laid down or racked."
            }
          ]
        },
        {
          "heading": "Recording the side unambiguously",
          "blocks": [
            {
              "type": "list",
              "items": [
                "State the viewing direction: from the butt looking towards the tip is the usual one.",
                "With the reel on top at 0°, a guide turned to the right as seen from the butt is at +90°; to the left, −90°, or 270°.",
                "Write the reel model and handle side on the record too."
              ]
            },
            {
              "type": "p",
              "text": "A recording table for every guide is in how to number guides in a spiral layout, and rub guides in why line touches the blank on a spiral rod. The layouts themselves are in what a spiral-wrapped casting rod is."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-determine-guide-spacing-on-a-casting-rod",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Guide spacing on a casting rod",
      "seoTitle": "Casting Rod Guide Spacing: Chart and Method | K-Labs Studio",
      "summary": "Fix the reel seat, set the butt guide about 500 mm from the level-wind as Fuji does, space the rest closer towards the tip, then adjust in a static check.",
      "metaDescription": "How to space guides on a level-wind casting rod: Fuji’s butt-guide method, a worked example from a published chart, and a static check to finish the layout.",
      "aliases": [
        "How do I determine guide spacing on a casting rod?",
        "casting rod guide spacing",
        "baitcaster guide spacing chart",
        "guide spacing for a 7 foot casting rod",
        "level-wind rod guide placement"
      ],
      "tags": [
        "guides",
        "spacing",
        "casting"
      ],
      "source": "Fuji: 2023 reference guide specifications, baitcasting KR concept procedure | American Tackle: TiForged double-foot casting kit spacing (PDF). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-determine-guide-spacing-on-a-spinning-rod",
        "how-should-i-measure-guide-positions",
        "how-many-running-guides-should-i-use",
        "what-is-static-guide-testing"
      ],
      "sections": [
        {
          "heading": "A casting rod starts from the level-wind",
          "blocks": [
            {
              "type": "p",
              "text": "Line leaves a level-wind reel in a nearly straight line from a fixed height, not in the wide coils a spinning spool throws. The first guide, called the butt guide, only has to collect that line and start lowering it towards the blank. So the reel seat position comes first, then the butt guide, then the rest spaced progressively closer towards the tip."
            }
          ]
        },
        {
          "heading": "Fuji’s procedure for its KR casting layout",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Set the grip lengths and the reel seat position first. Fuji says the most important distance is from the reel to the butt guide, so this has to be fixed before anything else.",
                "Draw a straight line from the top of the level-wind to the top of the butt guide ring. Fuji’s example places a KW10 butt guide on this line about 500 mm from the level-wind, and notes the position moves with the blank’s length, taper and the lures used.",
                "Extend that line, at the same angle, and place the second guide and the first running guide so the line passes through the centre of their rings.",
                "Choose the tip-section ring size for the rod’s action, and place the remaining guides at gradually shorter spacing towards the tip-top.",
                "Thread line through, bend the rod and check that the spacing looks even and the line does not touch the blank. If it does, adjust the spacing a little and test again; if it still touches, add a tip-section guide."
              ]
            },
            {
              "type": "p",
              "text": "Fuji’s level-wind rule is that the line should fall smoothly in height from the level-wind to the running guides, through rings at least as large as the level-wind opening. The level-wind also moves the line from side to side, so check that the line enters the butt guide ring cleanly at both ends of its travel, not only at the centre."
            }
          ]
        },
        {
          "heading": "A worked starting layout from a published chart",
          "blocks": [
            {
              "type": "table",
              "caption": "American Tackle’s TiForged double-foot casting chart for a 7 ft 0 in rod, measured from the tip-top ring to each guide ring",
              "columns": [
                "Guide (from the tip)",
                "Inches",
                "Millimetres (converted)"
              ],
              "rows": [
                [
                  "1",
                  "4",
                  "102"
                ],
                [
                  "2",
                  "8¼",
                  "210"
                ],
                [
                  "3",
                  "12⅝",
                  "321"
                ],
                [
                  "4",
                  "17¼",
                  "438"
                ],
                [
                  "5",
                  "22",
                  "559"
                ],
                [
                  "6",
                  "27¾",
                  "705"
                ],
                [
                  "7",
                  "35",
                  "889"
                ],
                [
                  "8 (butt guide)",
                  "44¼",
                  "1124"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "This chart and Fuji’s procedure are separate starting points: use one or the other, then the static check. The chart assumes a 10 in (254 mm) rear grip, measured from the butt to the rear of the reel seat. If your handle is longer or shorter, the butt guide’s distance from the reel changes, so check it against the level-wind before you trust the chart. Chart spacing is measured from the tip, so mark the positions with the tip-top fitted. How to measure guide positions explains the marking."
            }
          ]
        },
        {
          "heading": "Finish with a static check",
          "blocks": [
            {
              "type": "p",
              "text": "The static check, as set out in the complete guide’s layout chapter, uses two lines. With the tip-top secured and the guides taped, a loading line tied to the tip bends the blank under a slow, controlled pull, and a second line runs from the reel through every guide with just enough tension to show its path. That path line is always straight between guides, so a straight span is not a fault. Look for the line touching the blank, passing so close that a little more bend would make contact, or turning much more sharply at one guide than at its neighbours. Unload the blank completely before moving anything. The check shows the loaded line path only: it cannot show how coils behave in a cast, how load is shared between guides, or how the rod rolls in the hand."
            },
            {
              "type": "list",
              "items": [
                "The line should not touch the blank between any two guides.",
                "Each span should shorten gradually towards the tip, without a sudden long gap.",
                "A clamped butt cannot show whether the rod tries to roll in the hand. Judge that by holding the finished rod under load; a casting rod with guides on top can try to roll over at heavy load, and a spiral wrap is one remedy."
              ]
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            },
            {
              "type": "p",
              "text": "Mark the final positions on the blank and record them. For the number of guides, see how many running guides a rod needs; for the spinning equivalent, see guide spacing on a spinning rod."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "American Tackle: TiForged double-foot casting kit spacing (PDF)"
            },
            {
              "type": "p",
              "text": "American Tackle: guide spacing charts"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Chart values are read from the published PDF; the kit is an example, not an endorsement."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-determine-guide-spacing-on-a-spinning-rod",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Guide spacing on a spinning rod",
      "seoTitle": "Spinning Rod Guide Spacing: Layout Method | K-Labs Studio",
      "summary": "Fit the reel, place the first guide from the spool’s line path, reduce the coils over a few guides, then space the running guides closer towards the tip.",
      "metaDescription": "Laying out guides on a spinning rod: first guide, reduction and choke, running guides and tip, using Fuji’s methods, with a static check and spacing record.",
      "aliases": [
        "How do I determine guide spacing on a spinning rod?",
        "determine guide spacing on a spinning rod",
        "spinning rod guide spacing chart",
        "guide spacing for a 7 foot spinning rod",
        "how far apart should spinning guides be"
      ],
      "tags": [
        "guides",
        "spacing",
        "spinning"
      ],
      "source": "Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | K-Labs: softbait guide layout (https://klabs.co.nz/softbait-guide-layout-nz/) | K-Labs: fishing rod guide spacing (https://klabs.co.nz/fishing-rod-guide-spacing-nz/). Checked 27 Dec 2026.",
      "related": [
        "where-should-the-stripper-guide-sit-on-a-spinning-rod",
        "what-is-the-kr-concept-guide-system",
        "how-many-running-guides-should-i-use",
        "what-is-static-guide-testing",
        "how-should-i-measure-guide-positions",
        "should-i-position-the-reel-seat-before-spacing-guides"
      ],
      "sections": [
        {
          "heading": "Three parts of one guide train",
          "blocks": [
            {
              "type": "p",
              "text": "A spinning layout has three jobs to do in order. The first guides gather the wide spiral of line coming off the spool. The next few reduce it to a straight line, at the choke point. The running guides then carry that line along the bending blank to the tip. Laying them out in that order, with the reel fitted, is what makes a spinning rod cast well."
            },
            {
              "type": "table",
              "caption": "The parts of a spinning guide train",
              "columns": [
                "Part",
                "Job",
                "Where it is set out"
              ],
              "rows": [
                [
                  "First (stripper) guide",
                  "Gathers the coils without slapping the blank",
                  "Where the stripper guide should sit"
                ],
                [
                  "Reduction guides",
                  "Reduce the coils smoothly to the choke point",
                  "What a choke point is"
                ],
                [
                  "Running guides and tip",
                  "Keep the line off the blank under load",
                  "How many running guides a rod needs"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Choose one system and follow it",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji publishes two spinning methods, and their positions should not be mixed. In its new guide concept, the final reduction guide sits near the point where the reel’s centre line, sloping at about 4°, meets the rod. In its KR concept, a tall butt guide is slid along the blank until the top of its ring meets that centre line, then the rest of the reduction guides are placed on a straight line to the first running guide. What the KR concept guide system is explains the second in full, and how reel size affects spinning guide placement explains why the reel must be fitted first."
            },
            {
              "type": "steps",
              "items": [
                "Fit the reel in the seat at its fishing position.",
                "Place the first guide by the method you are following.",
                "On a KR layout, place the first running guide about halfway between the butt guide and the tip-top, as Fuji’s KR procedure does, then the reduction guides between them. On a new guide concept layout, place the final reduction guide near the centre-line crossing.",
                "Place the remaining running guides at progressively shorter spacing towards the tip.",
                "Tape everything, thread the line and do a static check."
              ]
            }
          ]
        },
        {
          "heading": "Check it under load",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s final step is the same for both systems: bend the rod with line through the guides, check that the spacing looks natural and the line does not touch the blank, and adjust. If the rod is for softbaits on braid, check the leader knot through every guide as well; see guides for braid and leader knots. K-Labs’ softbait guide layout and guide spacing articles give fishing context for New Zealand softbait rods."
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            }
          ]
        },
        {
          "heading": "A spacing record you can use again",
          "blocks": [
            {
              "type": "p",
              "text": "Record each guide’s position from one named reference, usually the tip-top, and the gap to the next guide. An illustrative record: guides at 120, 245, 390 and 560 mm from the tip give gaps of 120, 125, 145 and 170 mm. These are example figures, not a recommended layout. If the third guide moves to 400 mm, its two gaps become 155 and 160 mm and nothing else changes. How to measure guide positions covers the marking, and the complete guide’s guide placement chapter covers the bench procedure."
            },
            {
              "type": "p",
              "text": "If you change guide frames during the layout, check the new frame’s height as well as its ring size; Fuji’s MC chart is one example of a frame chart that gives both."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "K-Labs: softbait guide layout"
            },
            {
              "type": "p",
              "text": "K-Labs: fishing rod guide spacing"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-guides-work-for-a-spiral-wrapped-rod",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing guides for a Simple Spiral casting rod",
      "seoTitle": "Simple Spiral Wrap Rod Guides: What to Fit | K-Labs Studio",
      "summary": "For Kirkman’s Simple Spiral: a normal butt guide on top and running guides of one size underneath. A progressive transition needs its own frame choices.",
      "metaDescription": "Which guides suit a Simple Spiral casting rod: the butt guide, matched running guides underneath, a low rub guide, the tip-top, and progressive transitions.",
      "aliases": [
        "What guides work for a spiral-wrapped rod?",
        "guides for spiral wrap",
        "spiral wrap guide sizes",
        "spiral wrap casting guides",
        "guides for acid wrap"
      ],
      "tags": [
        "spiral",
        "casting",
        "guides"
      ],
      "source": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF) | Fuji: 2023 reference guide specifications. Checked 27 Dec 2026.",
      "related": [
        "what-is-a-spiral-wrapped-casting-rod",
        "what-is-an-offset-stripper-guide",
        "how-do-i-choose-left-or-right-spiral-orientation",
        "how-many-running-guides-should-i-use"
      ],
      "sections": [
        {
          "heading": "No special guides are needed",
          "blocks": [
            {
              "type": "p",
              "text": "This page follows Tom Kirkman’s Simple Spiral, where the butt guide stays on top and everything past it turns straight to the underside. Nothing about that layout needs a special guide; what changes is where each one points. The first guide does its usual job with the level-wind, and everything past it hangs underneath, as on a spinning rod. Only a guide on the side of the blank, if you use one, calls for a particular frame. A progressive transition, which turns several guides in steps, is different: see below."
            }
          ]
        },
        {
          "heading": "Guide by guide",
          "blocks": [
            {
              "type": "table",
              "caption": "Guide choices for a spiral wrap, following Kirkman’s Simple Spiral",
              "columns": [
                "Position",
                "What to fit",
                "Why"
              ],
              "rows": [
                [
                  "Butt guide (on top)",
                  "Your normal casting butt guide, sized for the level-wind",
                  "It does the same job as on a guides-on-top rod"
                ],
                [
                  "Running guides (underneath)",
                  "All the same size",
                  "Kirkman says there is no reason for a range of sizes past the butt guide"
                ],
                [
                  "Side or rub guide (optional)",
                  "A very low frame, or one bent low",
                  "Only to keep the line off the blank; a tall frame would lift the line"
                ],
                [
                  "Tip-top",
                  "Turned to the bottom with the running guides",
                  "It is in line with the running guides"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Kirkman’s method keeps the spacing exactly as you would set it for a guides-on-top rod after a static check. The side guide is an addition between the butt and second guides, usually at about 90° and halfway along, and it does not change the spacing. As an alternative to the side guide, he suggests a size A thread wrap with a few coats of finish where the line touches the blank."
            }
          ]
        },
        {
          "heading": "Frame type and ring material",
          "blocks": [
            {
              "type": "p",
              "text": "Use one ring material and frame family through the running guides, so the ring openings and heights match. Choose single- or double-foot frames as you would for the same rod with guides on top. Fuji’s KR casting layouts keep the guides on top, but share the principle: tip-section guides of one ring size, the same as the tip-top."
            },
            {
              "type": "p",
              "text": "On a progressive transition, the transition guides each sit at a different angle, and their frame heights matter because the line crosses the side of the blank through them. Choose them so the line clears the blank at each step, and confirm with a static check; where a spiral transition finishes covers the endpoint."
            }
          ]
        },
        {
          "heading": "Before you wrap",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Set the rod up as a guides-on-top casting rod, with guides taped, and do a static check.",
                "Without moving any guide along the blank, turn every guide past the butt guide to the underside. Fit the tip-top facing the underside when you bond it; do not try to turn a tip-top that is already bonded.",
                "Thread line from the reel through the guides, bend the blank as in the static check, and note where, if anywhere, the line touches the blank between the first two guides.",
                "Fit a low side guide or a protective thread wrap at that spot only if you want to."
              ]
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            },
            {
              "type": "p",
              "text": "For the reason a spiral wrap works, see what a spiral-wrapped casting rod is. For a layout that turns the first guide too, see what builders mean by an offset stripper guide, and for which side to choose, see left or right spiral orientation."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-a-spiral-wrapped-casting-rod",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What a spiral-wrapped casting rod is",
      "seoTitle": "Spiral Wrap Casting Rod: What It Is and Why | K-Labs Studio",
      "summary": "A casting rod whose guides turn from the top of the blank to the underside, so the line hangs below under load and the rod is far less inclined to twist.",
      "metaDescription": "What a spiral-wrapped (acid-wrapped) casting rod is, why builders use it, progressive and Simple Spiral layouts compared in a diagram, and how to record one.",
      "aliases": [
        "What is a spiral-wrapped casting rod?",
        "a spiral-wrapped casting rod",
        "acid wrap rod",
        "spiral wrap explained",
        "why spiral wrap a rod"
      ],
      "tags": [
        "spiral",
        "casting",
        "guides"
      ],
      "source": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF) (https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf) | K-Labs: acid-wrap jig rods, the pros and cons (https://klabs.co.nz/acid-wrap-jig-rods-the-pros-cons-and-why-theyre-still-around/). Checked 27 Dec 2026. Diagram: K-Labs schematic.",
      "related": [
        "can-spiral-wrapping-reduce-rod-twist-under-load",
        "what-guides-work-for-a-spiral-wrapped-rod",
        "how-do-i-choose-left-or-right-spiral-orientation",
        "where-should-a-spiral-wrap-transition-finish",
        "how-should-i-number-guides-in-a-spiral-layout"
      ],
      "sections": [
        {
          "heading": "Why a casting rod is spiral wrapped",
          "blocks": [
            {
              "type": "p",
              "text": "On a normal casting rod the guides sit on top of the blank, on the outside of the bend. Under heavy load the line pulls the guides towards the inside of the bend, and the rod tries to roll over in your hand. Turning the guides to the underside, as on a spinning rod, puts the line on the inside of the bend where it is stable. The reel still sits on top, so the guides have to turn from top to bottom along the rod: hence “spiral”. Builders also call it an acid wrap, especially on jig rods; K-Labs’ acid-wrap article covers the fishing trade-offs."
            }
          ]
        },
        {
          "heading": "Two ways to make the turn",
          "blocks": [
            {
              "type": "figure",
              "src": "/assets/knowledge/spiral-wrap-transitions.svg",
              "alt": "End-on views of the guides along two spiral layouts. Top: a progressive transition, with guides turned to 0, 60, 120 and then 180 degrees. Bottom: the Simple Spiral, with the butt guide on top, an optional low rub guide at 90 degrees, and every other guide at 180 degrees.",
              "caption": "Progressive transitions turn the line over several guides; the Simple Spiral turns every guide past the butt guide straight to the underside.",
              "width": 720,
              "height": 420
            },
            {
              "type": "table",
              "caption": "Progressive transition and Simple Spiral compared",
              "columns": [
                "",
                "Progressive transition",
                "Kirkman’s Simple Spiral"
              ],
              "rows": [
                [
                  "Butt guide",
                  "On top",
                  "On top, set as normal"
                ],
                [
                  "Transition",
                  "One or more guides turned part-way round",
                  "None; the line moves under by itself"
                ],
                [
                  "Guides past the transition",
                  "Underneath",
                  "All underneath, all the same size"
                ],
                [
                  "Spacing",
                  "Set for the spiral",
                  "Exactly as for the same rod with guides on top"
                ],
                [
                  "Side guide",
                  "Part of the transition",
                  "Optional low rub guide, only to keep line off the blank"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Kirkman developed the Simple Spiral as a method that could be explained in under a minute: set the rod up with guides on top, do a static check, then turn every guide past the butt guide, including the tip-top, to the bottom without moving any of them. The tip-top is turned before it is bonded. He says there is no need to transition the line; it goes under naturally. Because there are no transition guides, it can be rigged to either side."
            }
          ]
        },
        {
          "heading": "Where the transition finishes",
          "blocks": [
            {
              "type": "p",
              "text": "On a progressive layout, the transition finishes at the first guide that lines up with the underside guides. Record that guide by its position and angle; it cannot be worked out from the rod length. On a Simple Spiral there is no transition to finish: the second guide is already underneath. Where a spiral wrap transition should finish covers the progressive case in more detail."
            }
          ]
        },
        {
          "heading": "Write down the clock positions",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Use the reel side as 0° and the underside as 180°. The angles in the diagram are orientation examples, not prescribed positions for a particular rod.",
                "State the viewing direction, normally from the butt towards the tip, so left and right cannot be confused.",
                "Number guides in one direction, say whether the tip-top is counted, and give every guide a position and an angle.",
                "Check the finished rod with the reel fitted and the line loaded, for line touching the blank between the first guides."
              ]
            },
            {
              "type": "p",
              "text": "How to number guides in a spiral layout sets out a recording table. Guide choice is covered in what guides work for a spiral-wrapped rod, the side in left or right spiral orientation, and the twist question in whether spiral wrapping reduces rod twist under load."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)"
            },
            {
              "type": "p",
              "text": "K-Labs: acid-wrap jig rods, the pros and cons"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The diagram is a K-Labs schematic."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-an-offset-stripper-guide",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What builders mean by an offset stripper guide",
      "seoTitle": "Offset Stripper Guide on a Spiral Rod, Explained | K-Labs Studio",
      "summary": "A first guide turned part-way round the blank, used in some spiral wraps. Many spirals, including Kirkman’s Simple Spiral, keep it on top.",
      "metaDescription": "What an offset stripper guide is, where it is used in spiral-wrapped casting rods, how it differs from transition and rub guides, and how to record it.",
      "aliases": [
        "What is an offset stripper guide?",
        "an offset stripper guide",
        "offset butt guide",
        "offset first guide spiral",
        "rotated stripper guide"
      ],
      "tags": [
        "spiral",
        "casting",
        "guides"
      ],
      "source": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF). Checked 27 Dec 2026. The term is builder usage, not a manufacturer definition.",
      "related": [
        "what-guides-work-for-a-spiral-wrapped-rod",
        "what-is-a-spiral-wrapped-casting-rod",
        "how-do-i-choose-left-or-right-spiral-orientation",
        "how-do-i-determine-guide-spacing-on-a-casting-rod"
      ],
      "sections": [
        {
          "heading": "The term",
          "blocks": [
            {
              "type": "p",
              "text": "“Offset stripper” is rod builders’ shorthand rather than a manufacturer’s product name. The guide nearest the reel is mounted at an angle round the blank instead of straight up, so the line starts its move to the underside of a casting rod at the first guide. It is one way to set up a spiral wrap. It is not a different kind of guide; any suitable casting butt guide can be mounted that way."
            }
          ]
        },
        {
          "heading": "How it differs from other spiral layouts",
          "blocks": [
            {
              "type": "table",
              "caption": "Three ways a spiral wrap handles its first guides",
              "columns": [
                "Layout",
                "First guide",
                "How line reaches the underside"
              ],
              "rows": [
                [
                  "Offset first guide",
                  "Rotated away from the top",
                  "Starts turning at the first guide, then through any transition guides"
                ],
                [
                  "Transition spiral",
                  "On top",
                  "Through one or more guides rotated part-way, often about 90°"
                ],
                [
                  "Kirkman’s Simple Spiral",
                  "On top, set as normal",
                  "No transition guides; all guides past the first are spun straight to the bottom"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Kirkman describes the Simple Spiral as: set the rod up as a standard guides-on-top casting rod, keep the butt guide on top, and turn every guide past it, including the tip-top, to the bottom without changing any spacing. He says the line moves to the underside naturally. An optional low-frame guide on the side, which he calls a rub prevention guide, only stops the line touching the blank between the first two guides; it is not a transition guide and does not change the spacing."
            }
          ]
        },
        {
          "heading": "If you are copying an offset layout",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Record the angle of the first guide, the side it is rotated to, and the viewpoint (looking from the butt towards the tip).",
                "Record the angle and position of every guide before the first fully underslung one.",
                "Keep the reel and its handle side with the notes; the side the line runs to matters with an offset first guide.",
                "Tape the layout, thread line from the reel, and check under load that the line runs into each ring without pressing on the side of the frame."
              ]
            },
            {
              "type": "p",
              "text": "If you only want the rod to stop rolling over in the hand, the Simple Spiral is the simplest arrangement to set up and to explain. For guide choice in spiral wraps, see what guides work for a spiral-wrapped rod; for choosing the side, see choosing left or right spiral orientation."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "why-does-my-rod-feel-tip-heavy",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why a fishing rod feels tip-heavy",
      "summary": "Tip heaviness is the turning effect of the outfit’s weight ahead of the hand. Compare balance in the position the angler actually uses.",
      "aliases": [
        "Why does my rod feel tip-heavy?",
        "my rod feel tip-heavy",
        "my fishing rod feel tip-heavy"
      ],
      "tags": [
        "troubleshooting",
        "performance"
      ],
      "source": "OpenStax, University Physics Volume 1, 10.6 Torque (https://openstax.org/books/university-physics-volume-1/pages/10-6-torque)",
      "related": [
        "how-do-i-check-rod-balance-before-bonding-grips",
        "why-does-my-rod-s-handle-feel-uncomfortable"
      ],
      "sections": [
        {
          "heading": "Look at the leverage around the hand",
          "blocks": [
            {
              "type": "p",
              "text": "When a rod is held roughly horizontal, weight ahead of the grip creates a tip-down moment. The same weight produces more turning effect when its vertical line of action is farther horizontally from the hand. The balance of the assembled outfit depends on contributions from both sides of that point."
            }
          ]
        },
        {
          "heading": "Change one thing during the comparison",
          "blocks": [
            {
              "type": "p",
              "text": "Fit the usual reel and hold the rod where you fish it. Compare a different grip position, forward as well as back, or a different reel, one at a time. If the feel changes when the hand moves, you have changed the reference point. That observation helps narrow the question before reshaping a handle or changing guides."
            }
          ]
        },
        {
          "heading": "Keep balance and total weight in view",
          "blocks": [
            {
              "type": "p",
              "text": "A heavier reel or a rearward addition can shift the balance, depending on its location relative to the hand. It also adds overall weight. Compare both the tip-down feel and the heft of the whole outfit when deciding which result suits the intended use."
            }
          ]
        },
        {
          "heading": "Remedies, and how much each does",
          "blocks": [
            {
              "type": "table",
              "caption": "Ways to reduce tip-heaviness",
              "columns": [
                "Remedy",
                "Effect",
                "Cost"
              ],
              "rows": [
                [
                  "Weight at the rear of the handle",
                  "Moves the balance back",
                  "Adds overall weight"
                ],
                [
                  "A heavier reel",
                  "Moves the balance point towards the reel, but only reduces the tip-down feel if the extra weight sits behind the hand; weight ahead of the hand adds to it",
                  "Adds weight; the reel must still suit the rod"
                ],
                [
                  "Moving the grip and seat",
                  "Forward shortens the blank ahead of the hand and usually reduces the tip-down feel; back lengthens it",
                  "Changes reach; only possible before the handle is glued"
                ],
                [
                  "Lighter tip-side guides",
                  "Removes weight where it has most leverage",
                  "Only on a new build or a re-guide"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Leverage is why the last remedy is so effective. With illustrative figures: removing 2 g of guides 1.8 m in front of the hand reduces the turning effect by 2 × 1,800 = 3,600 g·mm. Cancelling the same turning effect with a weight 450 mm behind the hand needs 3,600 ÷ 450 = 8 g. Two grams off the tip does the work of eight grams at the end of the handle, and makes the outfit lighter rather than heavier. The method is in checking rod balance during a handle dry fit."
            }
          ]
        }
      ],
      "seoTitle": "Why Does My Rod Feel Tip-Heavy? Causes and Fixes | K-Labs Studio",
      "metaDescription": "Why a fishing rod feels tip-heavy and how to fix it: butt weight, reel choice, seat position or lighter tip-side guides, with a worked balance comparison.",
      "published": "2026-11-28"
    },
    {
      "id": "why-does-my-rod-s-handle-feel-uncomfortable",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Diagnosing an uncomfortable fishing rod handle",
      "summary": "Identify where the handle interferes with your usual grip or stroke, then compare the relevant dimension with a comfortable rod.",
      "aliases": [
        "Why does my rod's handle feel uncomfortable?",
        "my rod's handle feel uncomfortable"
      ],
      "tags": [
        "troubleshooting",
        "performance"
      ],
      "source": "St. Croix Rod, Mojo Musky model specifications (https://stcroixrods.com/collections/musky-pike/products/mojo-musky) | American Tackle: TiForged double-foot spinning kit spacing, with rear-grip lengths (PDF) (https://www.americantackle.us/_files/ugd/8bdd64_871a674de70a463c885ee58f01551c87.pdf). Checked 27 Dec 2026.",
      "related": [
        "why-does-my-rod-feel-tip-heavy",
        "how-do-i-measure-reel-seat-position"
      ],
      "sections": [
        {
          "heading": "Name the exact contact",
          "blocks": [
            {
              "type": "p",
              "text": "Fit the reel you normally use and reproduce the troublesome hold. A trigger pressing a finger, a hood under the palm and a butt that catches your sleeve are different fit problems. Write down where it happens and whether it appears during the retrieve, the lure stroke or a two-handed hold."
            }
          ]
        },
        {
          "heading": "Compare one feature at a time",
          "blocks": [
            {
              "type": "p",
              "text": "Choose a rod that feels comfortable for the same job. Measure its butt-to-seat distance and note the grip shape and hand position. If the problem is local pressure at the reel, compare the seat and shoulder shape before assuming the whole handle needs to be shorter."
            }
          ]
        },
        {
          "heading": "Give the builder a useful brief",
          "blocks": [
            {
              "type": "p",
              "text": "Describe the position and motion you want to preserve. For example, say that the butt runs into your forearm during a tip-down stroke while the front grip feels right. The builder can then dry fit a different rear length and keep the successful part of the handle as the reference."
            }
          ]
        },
        {
          "heading": "Starting dimensions",
          "blocks": [
            {
              "type": "p",
              "text": "A handle that fits one angler can be wrong for another, but published charts give starting points. American Tackle’s spacing charts assume these butt-to-seat lengths. They are the lengths the charts’ spacing was worked out with, not recommendations for a particular hand or arm:"
            },
            {
              "type": "table",
              "caption": "Rear-grip lengths assumed in American Tackle’s spinning charts",
              "columns": [
                "Rod length",
                "Butt to rear of seat"
              ],
              "rows": [
                [
                  "6 ft 6 in",
                  "8 in (203 mm)"
                ],
                [
                  "7 ft 0 in",
                  "10 in (254 mm)"
                ],
                [
                  "7 ft 6 in",
                  "11 in (279 mm)"
                ],
                [
                  "8 ft 0 in",
                  "12 in (305 mm)"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "If the butt catches a sleeve or forearm on a tip-down stroke, the rear grip is likely too long for that use; if the rod levers out of the hand when fighting a fish, it may be too short. Compare with a rod that feels right, measured as in measuring reel seat position on a rod blank."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "American Tackle: TiForged double-foot spinning kit spacing, with rear-grip lengths (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "Why Does My Rod Handle Feel Uncomfortable? | K-Labs Studio",
      "metaDescription": "Diagnosing an uncomfortable rod handle: where it presses, comparing with a rod that fits, typical rear-grip lengths as starting points, and briefing a builder.",
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-check-rod-balance-before-bonding-grips",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Checking rod balance during a handle dry fit",
      "seoTitle": "How to Check Rod Balance Before Gluing Grips | K-Labs Studio",
      "summary": "With guides and tip-top taped on and the reel fitted, find where the outfit balances. Then move the seat or add butt weight before anything is glued.",
      "metaDescription": "How to check rod balance before gluing the handle: what to fit, finding the balance point, and a worked example of how far a butt weight or seat shift moves it.",
      "aliases": [
        "How do I check rod balance before bonding grips?",
        "rod balance point",
        "balance a fishing rod",
        "butt weight rod balance",
        "rod balance before gluing"
      ],
      "tags": [
        "handles",
        "balance",
        "assembly"
      ],
      "source": "Fuji: BRC and BRC-GC butt caps (PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/10/2022_BRC_BRC-GC.pdf) | Flex Coat: cork ring clamp instructions (PDF) (https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf). Checked 27 Dec 2026. Worked example: K-Labs illustration.",
      "related": [
        "why-does-my-rod-feel-tip-heavy",
        "how-do-i-measure-reel-seat-position",
        "how-do-i-choose-a-butt-cap",
        "how-do-i-plan-a-split-grip-layout"
      ],
      "sections": [
        {
          "heading": "Assemble what will be on the rod",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Tape on every guide and the tip-top at their planned positions.",
                "Dry-fit the seat, grips and butt cap at their planned positions.",
                "Fit the reel the rod will be fished with, spooled with line.",
                "Rest the rod on a narrow edge, such as a pencil or a finger, and slide it until it balances. Mark that point.",
                "Measure from the balance point to where the angler’s hand will hold the rod."
              ]
            },
            {
              "type": "p",
              "text": "A rod that balances at or just in front of the hand feels light in use. One that balances well forward feels tip-heavy; see why a rod feels tip-heavy."
            }
          ]
        },
        {
          "heading": "Moving the balance point",
          "blocks": [
            {
              "type": "p",
              "text": "The balance point moves when you add weight behind the hand or move the reel. The amount is simple lever arithmetic: the weight needed equals the outfit’s mass times the distance you want to move the balance point, divided by how far the new weight sits behind the point you want the rod to balance at. In the example that point is the hand."
            },
            {
              "type": "table",
              "caption": "A worked example, with illustrative figures",
              "columns": [
                "Step",
                "Figures"
              ],
              "rows": [
                [
                  "Outfit mass, rod and reel",
                  "400 g"
                ],
                [
                  "Balance point now",
                  "50 mm in front of the hand"
                ],
                [
                  "Turning effect to cancel",
                  "400 g × 50 mm = 20,000 g·mm"
                ],
                [
                  "Butt weight position",
                  "450 mm behind the hand, the new balance point"
                ],
                [
                  "Weight needed",
                  "20,000 ÷ 450 ≈ 44.4 g"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Moving the reel seat and grip back together is not the same as adding weight. The hand moves back with them, so more blank sits ahead of the hand and the tip-down feel can get worse. In the dry fit, try the grip and seat a little forward as well as back, and compare each against added butt weight. A heavier butt cap is one way to add the weight."
            }
          ]
        },
        {
          "heading": "Record it",
          "blocks": [
            {
              "type": "p",
              "text": "Write down the balance point, the reel used and any added weight, so the result can be repeated after gluing. Measuring the seat position is covered in how to measure reel seat position, and butt caps in choosing a butt cap."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: BRC and BRC-GC butt caps (PDF)"
            },
            {
              "type": "p",
              "text": "Flex Coat: cork ring clamp instructions (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The worked example uses illustrative figures."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-choose-a-butt-cap",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing a butt cap for a custom fishing rod",
      "summary": "Match the cap to its mating surface and grip profile, then dry fit it to confirm the finished butt length and transition.",
      "aliases": [
        "How do I choose a butt cap?",
        "choose a butt cap",
        "How to choose a butt cap"
      ],
      "tags": [
        "components",
        "materials"
      ],
      "source": "Fuji Kogyo, BRC and BRC-GC butt caps (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/10/2022_BRC_BRC-GC.pdf) | Flex Coat, Cork Ring Clamp and handle assembly instructions (https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf) | K-Labs, Studio Build Details and Guide Setup (K-Labs Studio: index.html:719,987; js/ui.js:17105) | K-Labs rod butt guide (https://klabs.co.nz/which-rod-butt/)",
      "related": [
        "how-do-i-check-rod-balance-before-bonding-grips",
        "how-do-i-plan-a-split-grip-layout",
        "how-do-i-measure-reel-seat-position"
      ],
      "sections": [
        {
          "heading": "Check the type of fit",
          "blocks": [
            {
              "type": "p",
              "text": "Find the mating surface, then compare its outside diameter with the bore of a cap that fits over it. Fuji’s BRC sheet lists the bore, outside profile and length separately."
            }
          ]
        },
        {
          "heading": "Cap types",
          "blocks": [
            {
              "type": "table",
              "caption": "Butt cap types",
              "columns": [
                "Type",
                "Suits",
                "Watch for"
              ],
              "rows": [
                [
                  "Rubber or composite cap",
                  "Light and medium rods; comfortable against the body",
                  "Wear on rough ground"
                ],
                [
                  "Metal cap (aluminium)",
                  "A durable, decorative finish",
                  "Cold and hard against the body"
                ],
                [
                  "Gimbal",
                  "Rods fought from a belt or gimbal holder",
                  "Slot alignment with the reel"
                ],
                [
                  "Fighting butt",
                  "Extra length to brace against the body",
                  "Adds length to the handle dimension"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "A longer cap does not move a seat that is already fixed. It moves the finished butt, so the distance from the butt to the seat grows by the extra projection. On a new build, decide which you are keeping, the butt-to-seat distance or the grip length, as shown in measuring reel seat position on a rod blank."
            }
          ]
        },
        {
          "heading": "Compare the assembled profile",
          "blocks": [
            {
              "type": "p",
              "text": "Place the proposed cap against the rear grip in a dry fit. Look at the seam and feel the change in diameter where the parts meet. Two caps can fit a similar mating surface and still leave a different outline or finished handle length."
            }
          ]
        },
        {
          "heading": "Use the finished butt as your reference",
          "blocks": [
            {
              "type": "p",
              "text": "If you swap to a longer cap, recheck the distance from its finished end to the seat. Record the exact part number and material with the revised handle dimension so the same cap can be ordered again."
            }
          ]
        },
        {
          "heading": "Test the cap with its support",
          "blocks": [
            {
              "type": "p",
              "text": "For a rod used in a fighting belt or keyed holder, try the actual gimbal and receiver before bonding. Check slot alignment, engagement and removal with the reel upright. For a rod braced against the body, compare the contact and comfort of a rounded cap with the customer’s normal stance."
            },
            {
              "type": "p",
              "text": "Record the fitted cap along with the finished butt reference so future seat and guide measurements can be repeated. See the K-Labs rod butt guide for the practical choices."
            }
          ]
        }
      ],
      "seoTitle": "Choosing a Butt Cap for a Fishing Rod | K-Labs Studio",
      "metaDescription": "Choosing a rod butt cap: rubber, metal, gimbal and fighting butts compared, when each suits, Fuji BRC dimensions, and how the cap changes handle length.",
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-select-a-hook-keeper",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing a hook keeper for a fishing rod",
      "seoTitle": "How to Choose a Hook Keeper for a Rod | K-Labs Studio",
      "summary": "Pick the style for what you hang on it: a standard wire keeper for bare hooks, an open drop-shot style for rigged soft baits, a folding keeper to sit flush.",
      "metaDescription": "Choosing a rod hook keeper: standard, folding, drop-shot and ring-mounted styles, Fuji and ALPS examples, where to place it, and how to fit one.",
      "aliases": [
        "How do I select a hook keeper?",
        "select a hook keeper",
        "best hook keeper for a rod",
        "where to put a hook keeper",
        "drop shot hook keeper"
      ],
      "tags": [
        "components",
        "hook keepers"
      ],
      "source": "Fuji: MHKM multi hook keeper (PDF) | Batson catalogue: ALPS drop shot hook keeper | Mud Hole: the evolution of hook keepers. Checked 27 Dec 2026.",
      "related": [
        "how-do-i-choose-a-butt-cap",
        "how-do-i-select-a-tip-top-guide",
        "what-is-the-difference-between-single-foot-and-double-foot-guides",
        "can-i-replace-a-damaged-guide-ring"
      ],
      "sections": [
        {
          "heading": "Why fit one",
          "blocks": [
            {
              "type": "p",
              "text": "A hook keeper gives the hook somewhere to sit when the rod is carried. Without one, most people hook onto a guide, and the hook rubs the frame or ring. Mud Hole notes that this damages the guide, and that pulling the bait to tension the line, rather than winding in the slack, is an easy way to break a tip."
            }
          ]
        },
        {
          "heading": "Types of hook keeper",
          "blocks": [
            {
              "type": "table",
              "caption": "Common hook keeper styles",
              "columns": [
                "Style",
                "How it mounts",
                "Suits"
              ],
              "rows": [
                [
                  "Standard wire keeper",
                  "Wrapped on, one or two feet",
                  "Bare hooks and lures; small and large sizes"
                ],
                [
                  "Folding keeper",
                  "Wrapped on; folds flat when not in use",
                  "Fly rods and light rods where a flush profile matters"
                ],
                [
                  "Drop-shot or open style",
                  "Wrapped on; open hanger",
                  "Rigged soft baits, drop-shot and Texas rigs, held without tearing the bait"
                ],
                [
                  "Ring-mounted keeper",
                  "Held by rubber rings; slides to position",
                  "Adding a keeper to a finished rod, or moving it later"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Two examples show the range. ALPS’s drop-shot keeper, sold by Batson, is SS316 stainless; Batson’s catalogue says the line goes over it just above the weight, so the keeper holds the line rather than the hook or the bait, and the sinker hangs clear of the blank. A standard keeper holds the hook itself. Fuji’s MHKM is ring-mounted: its sheet gives a stainless hook on an ABS or polyacetal body, a double-lock mechanism, and two rubber rings to fit rods of 5–9 mm and 9–16 mm."
            }
          ]
        },
        {
          "heading": "Where to put it",
          "blocks": [
            {
              "type": "list",
              "items": [
                "A common position is just in front of the foregrip or winding check, in line with the guides, so the line runs straight from the hook to the first guide.",
                "Check it with the reel fitted and the rod in your hand: it must not sit where your fingers or the reel foot touch it.",
                "For a ring-mounted keeper, measure the blank at the intended position and check it is within the maker’s fit range."
              ]
            }
          ]
        },
        {
          "heading": "Fitting a wrapped keeper",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Prepare the keeper foot as you would a guide foot, with a smooth ramp at the end.",
                "Tape it in line with the guides, at the position you chose with the reel fitted.",
                "Wrap it like a guide and finish it with the guide wraps.",
                "Check that the hook point sits clear of the blank when the keeper is in use."
              ]
            },
            {
              "type": "p",
              "text": "Wrapping and finish are covered in the complete guide’s wrapping chapter. If a hook has been stored on a guide and marked it, see whether a damaged guide ring can be replaced."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: MHKM multi hook keeper (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Batson catalogue: ALPS drop shot hook keeper"
            },
            {
              "type": "p",
              "text": "Mud Hole: the evolution of hook keepers"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Products named are examples, not endorsements."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-store-spare-rod-building-components",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Organising spare rod-building components",
      "summary": "Store loose parts under their model and dimensions so an exact replacement can be identified when a job returns to the bench.",
      "aliases": [
        "How should I store spare rod-building components?",
        "store spare rod-building components",
        "How to store spare rod-building components"
      ],
      "tags": [
        "components",
        "materials"
      ],
      "source": "Fuji Kogyo, LG stainless tip-top specifications (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_LG_stain.pdf) | ProProducts, ProWrap ColorFast thread product table (https://proproducts.us/products/prowrap-colorfast-rod-winding-thread-size-a-650-yds)",
      "related": [
        "what-tools-are-essential-for-a-beginner-rod-builder",
        "how-do-i-choose-guide-ring-material",
        "what-is-the-difference-between-single-foot-and-double-foot-guides",
        "how-do-i-select-a-tip-top-guide"
      ],
      "sections": [
        {
          "heading": "Keep the useful label with the part",
          "blocks": [
            {
              "type": "p",
              "text": "Use labelled compartments for each exact guide model and size. A sample label, with a fictional part code: “Example Co. KL-10. Ring 10, single foot, stainless frame. Qty 3. Returned from job 1042, 27 Dec 2026.” For a tip top, keep both its ring designation and tube size. A loose top that looks right from above can have a different tube, so avoid relying on appearance when returning it to stock."
            }
          ]
        },
        {
          "heading": "Store the comparison details",
          "blocks": [
            {
              "type": "p",
              "text": "Keep thread family, colour code and size with the spool, even when several products share a colour name. For handle components, keep the supplier code and fit dimension with the part. Use the same fields on the build sheet so inventory and the installed part can be matched."
            }
          ]
        },
        {
          "heading": "Separate leftovers from job stock",
          "blocks": [
            {
              "type": "p",
              "text": "When a job is done, check the component list before returning unused parts. Put an unidentified spare in its own compartment until measured and identified. That preserves the meaning of the bin labels for the next order."
            }
          ]
        },
        {
          "heading": "Storage conditions",
          "blocks": [
            {
              "type": "table",
              "caption": "Storage conditions by material",
              "columns": [
                "Material",
                "Store",
                "Why"
              ],
              "rows": [
                [
                  "Thread",
                  "In closed drawers or boxes, out of sunlight",
                  "Light fades thread colours over time"
                ],
                [
                  "Epoxy adhesives and finishes",
                  "Sealed, at room temperature, with the purchase date written on",
                  "Both have a maker’s shelf life, and cold can thicken or crystallise resin"
                ],
                [
                  "Cork",
                  "Dry and airy, not sealed in plastic while damp",
                  "Cork stored damp can grow mould"
                ],
                [
                  "EVA and foam",
                  "Flat, away from heat and weight",
                  "Pressure leaves dents"
                ],
                [
                  "Guides and tip-tops",
                  "In labelled compartments by model and size",
                  "Small parts are easy to mix up"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Check the finish or adhesive maker’s stated shelf life and storage temperature on the label, and use older stock first. Before a job, read why rod finish can stay tacky: old or cold material can be one cause."
            }
          ]
        }
      ],
      "seoTitle": "Storing Rod Building Components and Supplies | K-Labs Studio",
      "metaDescription": "Storing spare rod-building parts: labelling guides and tip-tops, keeping thread out of sunlight, epoxy and finish shelf life, and cork in dry, airy storage.",
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-inspect-a-custom-rod-before-a-fishing-trip",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Inspecting a custom rod before a fishing trip",
      "seoTitle": "Pre-Trip Fishing Rod Checklist: Go or No-Go | K-Labs Studio",
      "summary": "A five-minute go/no-go check: reel seat, guide rings, tip-top, joins, wraps and line. Any crack, loose part or damaged ring means the rod stays home.",
      "metaDescription": "A pre-trip fishing rod checklist: reel seat, guide rings and tip-top, ferrule joins, wraps, line and leader, and the faults that mean leaving the rod at home.",
      "aliases": [
        "How do I inspect a custom rod before a fishing trip?",
        "pre trip rod check",
        "fishing rod checklist",
        "check rod before fishing",
        "rod inspection before use"
      ],
      "tags": [
        "care",
        "inspection",
        "maintenance"
      ],
      "source": "ONE&ONE: pack rod product care (https://www.oneandonefishing.com/pages/pack-rod-product-care) | CTS: Sensor Fit joins, fit gap and care (https://ctsfishing.com/sensor-fit/) | Shimano / PowerPro: post-trip care for braided line (https://fishshop.shimano.com/blogs/powerpro/post-trip-care-and-maintenance-for-braided-line). Checked 27 Dec 2026.",
      "related": [
        "what-maintenance-should-customers-perform-on-custom-rods",
        "why-do-guides-crack-or-lose-inserts",
        "why-does-a-ferrule-joint-loosen-during-fishing",
        "how-should-i-clean-saltwater-fishing-rods"
      ],
      "sections": [
        {
          "heading": "The checklist",
          "blocks": [
            {
              "type": "table",
              "caption": "Pre-trip go or no-go",
              "columns": [
                "Check",
                "How",
                "Stay home if"
              ],
              "rows": [
                [
                  "Reel seat",
                  "Lock the reel in and try to move it",
                  "The reel or seat moves, or a hood is cracked"
                ],
                [
                  "Guide rings",
                  "Run a cotton bud or a scrap of nylon stocking through each ring",
                  "It snags: a cracked or chipped ring cuts line"
                ],
                [
                  "Tip-top",
                  "As for the guides, and check it does not turn on the blank",
                  "Loose, cracked or bent"
                ],
                [
                  "Joins",
                  "Fit the sections firmly with the guides aligned",
                  "A join will not seat, or the blank near it is cracked"
                ],
                [
                  "Wraps and finish",
                  "Look along every guide wrap",
                  "A guide is loose, or thread is cut through"
                ],
                [
                  "Blank",
                  "Look along it in good light",
                  "Any crack, crush mark or deep scratch, especially after a knock"
                ],
                [
                  "Line and leader",
                  "Check the end of the braid that does the work",
                  "Not a reason to leave the rod: if it is frayed, flattened or nicked, cut back and retie or respool, then recheck the rings it ran through"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "PowerPro advises checking the first 20–30 feet of braid, the section that rubs on rocks, structure, guides and fish, for fraying, flat or shiny spots, nicks and colour loss, and cutting and retying if anything looks wrong. ONE&ONE’s care sheet gives the same rule for the rod: if you notice cracks, deformation, loose parts or anything unusual, stop and inspect before loading it."
            }
          ]
        },
        {
          "heading": "Joins",
          "blocks": [
            {
              "type": "p",
              "text": "Follow the rod or blank maker’s instructions for that joint first. In general, clean the male and female ends before fitting, push them together firmly, twisting only if the maker says to, and align the guides. CTS says its Sensor Fit joins should be firm and checked periodically during use, and that its technicians aim for a fit gap of 0.5–1 mm between sections. A join that works loose during the day will wear; see why a ferrule joint loosens during fishing."
            }
          ]
        },
        {
          "heading": "Packing",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Carry the rod in a tube or a padded sleeve, sections separate or the tip protected.",
                "Somewhere remote, a spare tip-top and a stick of tip-top hot-melt glue can save the trip.",
                "Never travel with the reel fitted and the line under tension through the tip."
              ]
            },
            {
              "type": "p",
              "text": "After the trip, follow cleaning a fishing rod after saltwater use. Wider care is in what maintenance customers should perform on custom rods, and cracked rings in why guides crack or lose inserts."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "ONE&ONE: pack rod product care"
            },
            {
              "type": "p",
              "text": "CTS: Sensor Fit joins, fit gap and care"
            },
            {
              "type": "p",
              "text": "Shimano / PowerPro: post-trip care for braided line"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-organise-a-rod-building-bench",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Organising a rod-building workbench",
      "seoTitle": "Setting Up a Rod Building Bench | K-Labs Studio",
      "summary": "Give the longest blank a clear path, keep sanding away from wrapping and finishing, light from the side, and keep a dust-free curing spot.",
      "metaDescription": "How to set up a rod building bench: length for the longest blank, clean and dusty zones, lighting, the wrapper and thread path, a curing area and dust control.",
      "aliases": [
        "How should I organise a rod building bench?",
        "rod building bench setup",
        "rod building workshop layout",
        "rod wrapping station",
        "curing area for rods"
      ],
      "tags": [
        "workshop",
        "setup",
        "beginners"
      ],
      "source": "CRB: HWS-1 hand wrapping system instructions (PDF, via Mud Hole) (https://blog.mudhole.com/wp-content/uploads/2015/03/CRB-Hand-Wrapping-System.pdf) | Fuji: hand rod wrapper specifications (PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_rodbuilding_03.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-tools-are-essential-for-a-beginner-rod-builder",
        "how-to-practise-wrapping-a-rod-guide",
        "how-long-should-i-wait-before-using-a-newly-finished-rod",
        "how-should-i-store-spare-rod-building-components"
      ],
      "sections": [
        {
          "heading": "Length first",
          "blocks": [
            {
              "type": "p",
              "text": "The bench, or the space around it, needs to take the longest blank you will build, assembled, with room to move along it. Assembled, a surf blank can be 4 m or more. Hand-wrapping systems such as CRB’s use movable supports along the blank and an extra stand for the tip or butt; dry-run the longest job you expect and check every support can sit where it is needed."
            }
          ]
        },
        {
          "heading": "Zones",
          "blocks": [
            {
              "type": "table",
              "caption": "Bench zones",
              "columns": [
                "Zone",
                "Work",
                "Keep away from"
              ],
              "rows": [
                [
                  "Dusty",
                  "Sanding, reaming, cutting cork, trimming",
                  "Wet finish and curing rods"
                ],
                [
                  "Clean",
                  "Wrapping, finishing",
                  "Dust, sanding and draughts"
                ],
                [
                  "Curing",
                  "Rods turning on a dryer while finish sets",
                  "Dust, traffic and anything that can knock them"
                ],
                [
                  "Storage",
                  "Parts in labelled trays, thread, adhesives",
                  "Heat and direct sun"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "If one bench must do everything, separate the jobs in time instead: sand and clean up, then wrap and finish another day."
            },
            {
              "type": "p",
              "text": "Dusty work needs extraction or a dust mask and eye protection, and finishes and solvents need ventilation and the protection on their safety data sheets. Keep solvents and any heat or flame apart. The complete guide covers this under working safely in the getting-started chapter."
            }
          ]
        },
        {
          "heading": "Light, thread path and dust",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Light the blank from the side as well as above: a low light shows gaps in thread wraps and bubbles in finish.",
                "Place the thread stand so the thread feeds through its tensioner without crossing the working area; Fuji’s hand wrapper drawing shows the stand and tensioner as part of the setup.",
                "Vacuum rather than sweep before finishing, and let the dust settle before opening finish.",
                "Lay guides out in order in a tray, with the sheet beside them."
              ]
            },
            {
              "type": "p",
              "text": "Tools for a first build are in what tools are essential for a beginner rod builder, wrapping practice in practising wrapping a rod guide, curing in how long to wait before using a newly finished rod, and parts storage in storing spare rod-building components. The complete guide’s getting-started chapter covers setting up for a first build."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CRB: HWS-1 hand wrapping system instructions (PDF, via Mud Hole)"
            },
            {
              "type": "p",
              "text": "Fuji: hand rod wrapper specifications (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-test-a-completed-rod-before-delivery",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Checking a completed rod before customer handover",
      "seoTitle": "Final Rod Check Before Handover: Checklist | K-Labs Studio",
      "summary": "Six gates before a rod goes out: full cure, every part secure, guides aligned, joins fit, a static check and gentle casts, then a cosmetic check and the record.",
      "metaDescription": "A custom rod handover checklist: cure, component security, alignment, joins, static check and test casts, cosmetic inspection and the build record.",
      "aliases": [
        "How should I test a completed rod before delivery?",
        "rod handover checklist",
        "final rod inspection",
        "test a new custom rod",
        "quality check custom rod"
      ],
      "tags": [
        "testing",
        "handover",
        "inspection"
      ],
      "source": "ONE&ONE: pack rod product care (https://www.oneandonefishing.com/pages/pack-rod-product-care). Checked 27 Dec 2026. K-Labs complete guide, ch. 10.",
      "related": [
        "how-do-i-check-casting-performance-after-a-build",
        "what-is-static-guide-testing",
        "how-long-should-i-wait-before-using-a-newly-finished-rod",
        "what-should-be-included-in-a-rod-specification-sheet"
      ],
      "sections": [
        {
          "heading": "Six gates",
          "blocks": [
            {
              "type": "table",
              "caption": "Handover gates",
              "columns": [
                "Gate",
                "Check",
                "Fail if"
              ],
              "rows": [
                [
                  "1. Cure",
                  "Finish and adhesives fully cured to their makers’ times",
                  "Any softness, tack or a print from a fingernail"
                ],
                [
                  "2. Security",
                  "Reel locks; seat, grips, checks, tip-top and every guide hold under hand pressure",
                  "Anything moves or creaks"
                ],
                [
                  "3. Alignment",
                  "Sight from the butt with the reel fitted",
                  "A guide sits off line, other than by its designed angle on a spiral layout"
                ],
                [
                  "4. Joins",
                  "Each join seats firmly with the guides aligned",
                  "A join rocks, will not seat or the alignment marks disagree"
                ],
                [
                  "5. Static check and casts",
                  "Two-line static check, then gentle casts with a hookless weight within the blank’s rating",
                  "Line touches the blank, slaps, or a knot catches"
                ],
                [
                  "6. Cosmetic",
                  "Wraps, finish edges, handle joins and blank in good light",
                  "Bare thread, a lifted edge, a crack or a glue smear"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            },
            {
              "type": "p",
              "text": "Cast only once the finish and adhesives have fully cured to the product label, every guide is wrapped and the tip-top is secure. Use a hookless practice weight within the rod’s rating, start with gentle casts, and wear eye protection. Choose an open area clear of people, with no overhead power lines in any direction you might cast: carbon fibre conducts electricity. Stop if anything moves, creaks or catches, and treat it as a failed gate."
            }
          ]
        },
        {
          "heading": "What goes with the rod",
          "blocks": [
            {
              "type": "list",
              "items": [
                "The specification sheet: blank, components, guide positions and finish.",
                "Care instructions: rinsing, drying and join care.",
                "The cure date, and when the rod can first be fished hard."
              ]
            },
            {
              "type": "p",
              "text": "The complete guide’s final chapter sets out the same checks with the method, and cure times are in how long to wait before using a newly finished rod. The static check is explained in what a static guide check tells you, casting in how to check casting performance after a build, and the sheet in what to include in a rod specification sheet."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "ONE&ONE: pack rod product care"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-maintenance-should-customers-perform-on-custom-rods",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "A maintenance routine for custom fishing rods",
      "seoTitle": "Fishing Rod Care and Maintenance Routine | K-Labs Studio",
      "summary": "Rinse and dry after every trip, check guides, ferrules and the seat each season, and bring the rod in at the first sign of damage. A care routine in one page.",
      "metaDescription": "A simple care routine for a custom fishing rod: after each trip, each season and before storage, what to check on guides, ferrules and seat, and when to stop.",
      "aliases": [
        "What maintenance should customers perform on custom rods?",
        "fishing rod maintenance",
        "how to look after a fishing rod",
        "rod care routine",
        "custom rod care instructions"
      ],
      "tags": [
        "maintenance",
        "care",
        "customers"
      ],
      "source": "Orvis UK: extending the life of your fly fishing equipment (https://www.orvis.co.uk/blogs/explore-orvis/fly-fishing-gear-maintenance-extending-the-life-of-your-equipment) | Orvis: how not to break your fly rod (https://news.orvis.com/fly-fishing/classic-pro-tips-how-not-to-break-your-fly-rod) | ONE&ONE: pack rod product care (https://www.oneandonefishing.com/pages/pack-rod-product-care) | Scott Fly Rods: care and maintenance (via Flyfish Europe) (https://flyfisheurope.com/flyfisheurope/care-and-maintenance/2785). Checked 27 Dec 2026.",
      "related": [
        "how-should-i-clean-saltwater-fishing-rods",
        "how-do-i-inspect-a-custom-rod-before-a-fishing-trip",
        "how-should-i-store-multi-piece-rods",
        "why-does-a-ferrule-joint-loosen-during-fishing"
      ],
      "sections": [
        {
          "heading": "After every trip",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Rinse the rod, guides and reel seat with fresh water, especially after salt; Orvis and ONE&ONE both advise it.",
                "Wipe off the water and let every section dry fully before it goes into a bag or tube. Scott warns that a rod stored wet can grow mildew and corrode.",
                "Take multi-piece rods apart by pulling straight apart close to the joint, twisting only if the rod maker says to, and never by the guides.",
                "Look along the guides for anything bent, and run a cotton bud through each ring to find chips, rather than a fingertip."
              ]
            },
            {
              "type": "p",
              "text": "Saltwater cleaning, including the reel seat and threads, is covered step by step in how to clean saltwater fishing rods."
            }
          ]
        },
        {
          "heading": "Each season, or every few months of regular use",
          "blocks": [
            {
              "type": "table",
              "caption": "A seasonal check",
              "columns": [
                "Part",
                "What to check",
                "If it fails"
              ],
              "rows": [
                [
                  "Guide rings and tip-top",
                  "Chips, cracks or a ring loose in its frame; run a cotton bud through each",
                  "Stop using it; replace the guide"
                ],
                [
                  "Guide wraps",
                  "Cracked or lifting finish, loose thread, a guide that moves",
                  "Rewrap before the guide works loose"
                ],
                [
                  "Ferrules",
                  "Clean, no cracks, seat firmly; Orvis advises checking them while fishing too",
                  "Clean and reseat; have a cracked one assessed"
                ],
                [
                  "Reel seat",
                  "Nut runs freely; seat does not turn on the blank",
                  "Clean the threads; a turning seat needs a repair"
                ],
                [
                  "Grips",
                  "Splits, loose sections, worn cork",
                  "Clean or repair before the damage spreads"
                ],
                [
                  "Blank",
                  "Scratches, cracks or soft spots, especially after a knock",
                  "Stop and have it assessed"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "ONE&ONE notes that impact damage to carbon is not always visible straight away, so look carefully at any rod that has been knocked, stepped on or caught in a door. The full pre-trip check is in how to inspect a custom rod before a fishing trip, and loose joints in why a ferrule works loose."
            }
          ]
        },
        {
          "heading": "Storage",
          "blocks": [
            {
              "type": "p",
              "text": "Store rods clean, dry and supported, out of hot cars and direct sun; Orvis warns that heat can cause delamination, soften glue and damage cork. Multi-piece rods are safest in their tube or sleeve, sections separated. See how to store multi-piece rods."
            }
          ]
        },
        {
          "heading": "When to bring it in",
          "blocks": [
            {
              "type": "caution",
              "text": "Stop using the rod and bring it in if a guide ring is chipped or missing, the blank has a crack, crush mark or soft spot, a ferrule is split, or the reel seat turns on the blank. Carbon fibre conducts electricity: keep rods away from overhead power lines, as ONE&ONE reminds owners."
            },
            {
              "type": "p",
              "text": "Keep the build record or care card with the rod, with the components used, so a repair can match the original guides and thread."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Orvis UK: extending the life of your fly fishing equipment"
            },
            {
              "type": "p",
              "text": "Orvis: how not to break your fly rod"
            },
            {
              "type": "p",
              "text": "ONE&ONE: pack rod product care"
            },
            {
              "type": "p",
              "text": "Scott Fly Rods: care and maintenance (via Flyfish Europe)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-tools-are-essential-for-a-beginner-rod-builder",
      "category": "techniques",
      "status": "verified",
      "published": "2026-11-28",
      "updated": "2026-12-27",
      "title": "Essential tools for your first rod build, and what can wait",
      "seoTitle": "Rod Building Tools for Beginners | K-Labs Studio",
      "summary": "A hand wrapper with thread tension, rule and caliper, blade, burnisher, hand reamer, epoxy, finish with clean mixing tools, and a way to keep the rod turning.",
      "metaDescription": "The tools a first fishing rod build needs: blank supports and thread tension, measuring, cutting, gluing, finish mixing and a way to keep the rod turning.",
      "aliases": [
        "What tools are essential for a beginner rod builder?",
        "what tools are essential for a beginner fishing rod builder",
        "rod building tools list",
        "what do I need to build a fishing rod",
        "beginner rod building kit"
      ],
      "tags": [
        "workshop",
        "tools",
        "beginners"
      ],
      "source": "Flex Coat: Hand Rod Wrapper HW1 instructions (https://flexcoat.com/blogs/rod-building-resources/hand-rod-wrapper-hw1-instructions; PDF https://cdn.shopify.com/s/files/1/0747/2686/7170/files/HW1Instructions2023.pdf); Measuring and Mixing (https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing); Rod Wrapping Finish Tips (https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips) | Mud Hole: bubbles help article (https://help.mudhole.com/en-US/how-do-i-get-rid-of-bubbles-in-my-finish-114449). Checked 27 Dec 2026. Category moved from FAQs to Techniques (spec §8); URL unchanged.",
      "related": [
        "how-should-i-organise-a-rod-building-bench",
        "what-is-the-difference-between-rod-building-epoxy-adhesive-and-thread-finish",
        "how-to-practise-wrapping-a-rod-guide",
        "how-tight-should-rod-wrapping-thread-be",
        "how-do-i-measure-a-blank-s-diameter-accurately"
      ],
      "sections": [
        {
          "heading": "The first-build kit",
          "blocks": [
            {
              "type": "p",
              "text": "A first build needs fewer tools than catalogues suggest. What matters is controlling the few things that decide the result: even thread tension, accurate measurements, clean mixing of adhesive and finish, and a rod that keeps turning while the finish sets. Buy for those, then add specialist tools once you know which builds you will repeat."
            },
            {
              "type": "table",
              "caption": "What a first build needs. Buy for the components and products you have chosen.",
              "columns": [
                "Job",
                "Minimum tool",
                "Notes"
              ],
              "rows": [
                [
                  "Support and wrap",
                  "Hand wrapper: padded V supports and a thread tension device",
                  "Steady, adjustable tension matters more than speed"
                ],
                [
                  "Measure",
                  "Steel rule or tape, and a vernier or digital caliper",
                  "Blank diameters for the tip-top, reel seat and grips"
                ],
                [
                  "Cut and trim",
                  "Single-edge razor blade or scalpel",
                  "Trims thread tags flush and levels cured finish"
                ],
                [
                  "Burnish",
                  "Smooth plastic or bone burnisher",
                  "Closes small gaps between thread turns"
                ],
                [
                  "Ream grips",
                  "Hand reamer, or abrasive on a tapered rod",
                  "Turn by hand and check the fit often"
                ],
                [
                  "Glue",
                  "Two-part rod-building epoxy; tip-top adhesive",
                  "Adhesive and thread finish are different products"
                ],
                [
                  "Mix finish",
                  "Silicone-free syringes or graduated cups; round, non-porous stirrers; foil",
                  "No wooden sticks, paper cups or pharmacy syringes"
                ],
                [
                  "Apply finish",
                  "Fine brush or a small spatula",
                  "Minimal brushing keeps bubbles down"
                ],
                [
                  "Keep it turning",
                  "Low-speed rod dryer, or turning by hand",
                  "Finish sags if it stops turning before it sets"
                ],
                [
                  "Protect yourself",
                  "Nitrile gloves, eye protection, ventilation, and a dust mask or extraction for cutting and sanding",
                  "Read the safety data sheet for each product"
                ],
                [
                  "Hold parts in place",
                  "Masking tape",
                  "Holds guides for dry fitting and testing"
                ],
                [
                  "Prepare guide feet",
                  "Fine file or abrasive",
                  "Only where the guide maker allows filing; some frames are coated"
                ],
                [
                  "Prepare the blank",
                  "Fine abrasive paper",
                  "Keys the bond areas, where the blank maker allows abrasion"
                ],
                [
                  "Fit the tip-top",
                  "Heat source for hot-melt tip-top adhesive",
                  "Gentle heat only; keep it clear of the blank and finish"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Why these tools matter",
          "blocks": [
            {
              "type": "p",
              "text": "A hand wrapper is the core of the kit. Flex Coat’s HW1 is a typical example: V-shaped uprights lined with soft hook-and-loop strips to hold the blank, and two tension devices to control the thread. The tension device decides how even your wraps are, so choose one you can adjust in small steps. See how tight wrapping thread should be."
            },
            {
              "type": "p",
              "text": "Mixing tools affect the finish more than most beginners expect. Flex Coat warns that pharmacy syringes can contain silicone, which makes finish fisheye. It recommends round, non-porous stirrers over wooden sticks or paper cups. Its minimum batch is 2 cc of each part by syringe or 5 cc by graduated cup, so buy measuring tools that suit the quantities you will mix. Mud Hole suggests keeping brushing to a minimum, or using a spatula, to avoid bubbles."
            },
            {
              "type": "p",
              "text": "A caliper earns its place on the first build. You need the blank diameter at the tip for the tip-top tube, and at the handle and seat positions for the reamer and arbors. See measuring a blank’s diameter accurately."
            }
          ]
        },
        {
          "heading": "What can wait",
          "blocks": [
            {
              "type": "p",
              "text": "A power wrapper, a lathe for turning grips, specialist wrapping jigs and decorative-wrap tools are worth buying once you know which builds you will repeat. For a first rod, a hand wrapper with good tension and a reliable way to turn the finish do more for the result than any of them."
            },
            {
              "type": "p",
              "text": "Ream grips by hand on a first build. Hand reaming is slower but gives you the control to stop before the bore is too large. Do not improvise a powered reamer from a drill."
            }
          ]
        },
        {
          "heading": "In the order you will use them",
          "blocks": [
            {
              "type": "p",
              "text": "The Complete Rod Building Guide follows the same sequence as the kit: preparation and dry fit, grip reamers, handle assembly, guide selection and placement, guide thread wrapping, and thread finish. Read the chapter before you buy for that stage. When the kit is together, practise wrapping a guide on a spare section first."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: Hand Rod Wrapper HW1 instructions"
            },
            {
              "type": "p",
              "text": "Flex Coat: measuring and mixing"
            },
            {
              "type": "p",
              "text": "Flex Coat: rod wrapping finish tips"
            },
            {
              "type": "p",
              "text": "Mud Hole: removing bubbles from finish"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Products named are examples, not endorsements."
            }
          ]
        }
      ]
    },
    {
      "id": "how-do-i-check-whether-a-guide-train-is-aligned",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Checking rod guide alignment at the bench",
      "seoTitle": "How to Check Rod Guide Alignment | K-Labs Studio",
      "summary": "Sight from behind the butt along the rings to the tip-top. Correct any guide while the thread is dry, and check again just before finishing.",
      "metaDescription": "Checking rod guide alignment: sighting down the blank, a reference mark or thread line, Fuji’s alignment card, what is acceptable, and fixing a wrapped guide.",
      "aliases": [
        "How do I check whether a guide train is aligned?",
        "rod guide alignment",
        "how to align rod guides",
        "guides not lined up",
        "align guides before epoxy"
      ],
      "tags": [
        "guides",
        "wrapping",
        "alignment"
      ],
      "source": "Fuji: SKSS and SKTS skeleton reel seats (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_SKSS_SKTS.pdf). Checked 27 Dec 2026. K-Labs complete guide, ch. 7 and ch. 8.",
      "related": [
        "how-tight-should-rod-wrapping-thread-be",
        "how-should-i-number-guides-in-a-spiral-layout",
        "how-should-i-measure-guide-positions",
        "what-is-static-guide-testing"
      ],
      "sections": [
        {
          "heading": "Why check, and when",
          "blocks": [
            {
              "type": "p",
              "text": "A guide that is turned off the line of the others makes the line rub one side of its ring and can twist the rod slightly under load. Guides are easiest to correct while the thread is dry. Check three times: on the taped layout, after each guide is wrapped, and again just before finishing."
            }
          ]
        },
        {
          "heading": "Sighting techniques",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Support the rod level on padded rests with the handle fixed so it cannot roll.",
                "Make a reference: the centre of the reel seat, a strip of tape along the top of the seat, or the reel itself fitted in the seat.",
                "Close one eye and sight from behind the butt, along the rings to the tip-top, against a plain, well-lit background.",
                "Each ring should sit centred side to side on the line of the others. Rings get smaller and lower towards the tip, so their centres do not line up in height; you are checking for side-to-side offset and lean only. Note any guide whose ring sits to one side or whose frame leans.",
                "For a second view, turn the rod over and sight along the guide feet, or stretch a fine thread from the butt guide to the tip-top and compare each ring’s side-to-side position with it."
              ]
            },
            {
              "type": "p",
              "text": "Fuji’s SKSS and SKTS skeleton seats come with a cut-out reel-foot card, which Fuji says can also be used to align the guides once the seat is bonded. Wrapping machines with a guide alignment tool do the same job."
            }
          ]
        },
        {
          "heading": "What is acceptable, and correcting it",
          "blocks": [
            {
              "type": "p",
              "text": "The aim is that you cannot see any guide sitting off the line when you sight down the rod. If you can see it, correct it. On a dry wrap, push the guide gently by the frame, not the ring, until it lines up; a correctly tensioned wrap lets it move under firm thumb pressure and then hold. If the guide will not move, or springs back, the wrap is too tight or the foot is not seated; unwrap and rewrap it rather than forcing it."
            },
            {
              "type": "caution",
              "text": "Once finish has gelled, a guide can no longer be moved without damaging the wrap. Check alignment again in the minutes after coating, while the finish is still liquid."
            }
          ]
        },
        {
          "heading": "Spiral rods",
          "blocks": [
            {
              "type": "p",
              "text": "On a spiral rod the guides do not form one straight line. Check each against its recorded angle instead; see how to number guides in a spiral layout. Guide positions along the rod are covered in how to measure guide positions, and thread tension in how tight rod wrapping thread should be."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: SKSS and SKTS skeleton reel seats (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-use-a-grip-wrap-calculator",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Using Studio’s Grip Wrap Calculator",
      "summary": "Enter the straight or tapered grip dimensions, cover width and trimming allowance to estimate material for a continuous spiral wrap.",
      "aliases": [
        "How do I use a grip-wrap calculator?",
        "use a grip-wrap calculator",
        "How to use a grip-wrap calculator"
      ],
      "tags": [
        "workshop",
        "measurement",
        "calculators"
      ],
      "source": "K-Labs Studio, Workshop Grip Wrap implementation (K-Labs Studio source dfa17b0: js/ui.js:999,2243,2464; index.html:350–415; tests/grip-wrap-layout.test.cjs)",
      "related": [
        "how-should-i-measure-a-tapered-grip",
        "how-do-i-convert-circumference-to-diameter",
        "how-do-i-measure-a-blank-s-diameter-accurately",
        "how-do-i-verify-a-printed-wrap-template-is-to-scale"
      ],
      "sections": [
        {
          "heading": "Enter the profile you are covering",
          "blocks": [
            {
              "type": "p",
              "text": "In Studio, open Workshop → Grip Wrap. Choose Straight Grip for a constant diameter, or Tapered Grip for separate start and end diameters. Enter the covered length and the cover width or cord diameter, checking the displayed units before comparing the result with your stock."
            }
          ]
        },
        {
          "heading": "Read the outputs separately",
          "blocks": [
            {
              "type": "p",
              "text": "Theoretical Wrap Length is the modelled spiral. Material Required includes the trimming allowance you entered. A tapered profile also displays separate start and finish cut angles. Write down both the profile and the allowance so you can recreate the estimate later."
            }
          ]
        },
        {
          "heading": "Keep the layout assumption visible",
          "blocks": [
            {
              "type": "p",
              "text": "The calculator assumes turns meet without a gap or overlap. If your layout deliberately leaves a gap or overlaps the previous turn, treat this output as a different layout."
            }
          ]
        },
        {
          "heading": "Check the estimate against the grip",
          "blocks": [
            {
              "type": "p",
              "text": "For a simple example, a straight 25 mm diameter grip covered over 120 mm with 10 mm wide tape has a circumference of about 78.5 mm. A quick estimate is the surface area divided by the tape width: 78.5 × 120 ÷ 10, or about 942 mm. For a straight grip with turns that just touch, that is exactly what the calculator models."
            },
            {
              "type": "table",
              "caption": "Calculator output for this example, with the default 5% allowance",
              "columns": [
                "Output",
                "Shown"
              ],
              "rows": [
                [
                  "Number of Revolutions",
                  "11.90"
                ],
                [
                  "Theoretical Wrap Length",
                  "942.478 mm"
                ],
                [
                  "Material Required",
                  "989.6 mm"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "If the grip tapers, measure both ends of the actual covered section rather than just the widest part. Measure the tape or cord itself, too. Dry-wrap a short section of the same material and check how it sits: compression, stretching, overlaps and gaps change how much material the job consumes."
            },
            {
              "type": "p",
              "text": "Print the template at actual size and measure its calibration mark before cutting. If the printed mark is wrong, correct the printer scaling first; do not change the rod measurements to compensate. The instructions for checking a printed wrap template show where to measure."
            }
          ]
        }
      ],
      "seoTitle": "Using Studio’s Grip Wrap Calculator | K-Labs Studio",
      "metaDescription": "Using the Studio grip wrap calculator: entering a straight or tapered grip, reading the outputs, a worked 25 mm example and checking the printed template.",
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-number-guides-in-a-spiral-layout",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Numbering guides on a spiral-wrapped rod",
      "seoTitle": "How to Number and Record Spiral Wrap Guides | K-Labs Studio",
      "summary": "Number from one end, state which end and the viewing direction, and give each guide a position and an angle. A one-row-per-guide table does it.",
      "metaDescription": "How to number and record the guides on a spiral-wrapped rod: direction, reference point, angle convention and a recording table, so repairs match the build.",
      "aliases": [
        "How should I number guides in a spiral layout?",
        "number guides in a spiral layout",
        "spiral wrap guide chart",
        "recording a spiral wrap",
        "spiral guide angles"
      ],
      "tags": [
        "spiral",
        "records",
        "guides"
      ],
      "source": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF) (https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-is-a-spiral-wrapped-casting-rod",
        "where-should-a-spiral-wrap-transition-finish",
        "how-do-i-check-whether-a-guide-train-is-aligned",
        "how-should-i-measure-guide-positions"
      ],
      "sections": [
        {
          "heading": "Why spiral guides need two numbers",
          "blocks": [
            {
              "type": "p",
              "text": "On a straight rod a guide is identified by its position along the blank. On a spiral rod two guides can sit at similar positions but face different ways, so each guide needs two figures: how far along, and how far round. Without both, a repair or a copy of the rod cannot reproduce the layout."
            }
          ]
        },
        {
          "heading": "Conventions to state on the record",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Numbering direction: from the tip-top towards the butt, which matches how spacing charts measure, or from the butt guide forward. Say which.",
                "Whether the tip-top is guide 0, guide 1, or listed separately.",
                "Position reference: distance from the tip-top ring, or from the butt, in millimetres.",
                "Angle reference: the reel side (top) as 0° and the underside as 180°.",
                "Viewing direction for angles: from the butt looking towards the tip. Then a guide at 90° to the right is unambiguous."
              ]
            }
          ]
        },
        {
          "heading": "A recording table",
          "blocks": [
            {
              "type": "table",
              "caption": "Illustrative spiral record, numbered from the tip-top and viewed from the butt. Example figures only.",
              "columns": [
                "Guide",
                "From tip-top (mm)",
                "Angle",
                "Frame and ring",
                "Role"
              ],
              "rows": [
                [
                  "Tip-top",
                  "0",
                  "180°",
                  "Record the model",
                  "Tip"
                ],
                [
                  "1",
                  "110",
                  "180°",
                  "Record the model",
                  "Running"
                ],
                [
                  "2",
                  "240",
                  "180°",
                  "Record the model",
                  "Running"
                ],
                [
                  "3",
                  "400",
                  "180°",
                  "Record the model",
                  "First underside"
                ],
                [
                  "4",
                  "600",
                  "120°",
                  "Record the model",
                  "Transition"
                ],
                [
                  "5",
                  "820",
                  "60°",
                  "Record the model",
                  "Transition"
                ],
                [
                  "6",
                  "1080",
                  "0°",
                  "Record the model",
                  "Butt guide"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "For a Simple Spiral, the angles are simpler: every guide is at 180° except the butt guide at 0°. The table still has one row for every guide fitted, plus a row for any rub guide at about 90°, which Kirkman treats as an addition rather than part of the spacing."
            }
          ]
        },
        {
          "heading": "Copying someone else’s layout",
          "blocks": [
            {
              "type": "p",
              "text": "If a published diagram numbers from the other end, or views from the tip, write both numbers against each guide before copying any dimension. Keep the same identifiers on the taped layout, the build record and any later repair note. Measuring positions is covered in how to measure guide positions, and checking alignment in how to check a guide train is aligned. The spiral-wrapped casting rod page explains the layouts themselves."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-the-difference-between-rod-power-and-action",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What rod power and action describe",
      "summary": "Power describes resistance to bending. Action describes where the bend develops, so keep both labels when comparing blank models.",
      "aliases": [
        "What is the difference between rod power and action?",
        "rod power and action",
        "fishing rod power and action"
      ],
      "tags": [
        "blanks",
        "rod",
        "design"
      ],
      "source": "Lamiglas, Rod Education (https://www.lamiglas.com/pages/rod-education) | St. Croix Rod, Mojo Musky model specifications (https://stcroixrods.com/collections/musky-pike/products/mojo-musky) | Common Cents System: process (PDF) (https://common-cents.info/wp-content/uploads/2024/07/CCS-Process.pdf) | Batson: Rainshadow blank CCS data (https://batsonenterprises.com/rainshadow-rod-blank-ccs-data). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-choose-a-rod-blank-for-a-particular-lure"
      ],
      "sections": [
        {
          "heading": "Read power and action separately",
          "blocks": [
            {
              "type": "p",
              "text": "Power describes how much the rod resists bending. Action describes the shape of that bend. Faster actions concentrate more of the initial flex toward the tip, while a moderate action typically bends farther down. A rod can have substantial power and still have a moderate action."
            }
          ]
        },
        {
          "heading": "Compare within the intended use",
          "blocks": [
            {
              "type": "p",
              "text": "Lamiglas gives different examples of what medium power means for surf and steelhead rods. Read the model’s intended application and stated line and lure ratings alongside its power label. Record the manufacturer’s wording rather than converting one brand’s category into another."
            }
          ]
        },
        {
          "heading": "Write both fields on the order",
          "blocks": [
            {
              "type": "p",
              "text": "If a customer asks for a medium rod, establish which rod family they have in mind and ask what sort of bend they like. Keep the requested action separate on the order sheet so that a change of blank model does not quietly change both choices."
            }
          ]
        },
        {
          "heading": "Same power, different action",
          "blocks": [
            {
              "type": "table",
              "caption": "Two blanks of the same power, illustrative",
              "columns": [
                "",
                "Blank 1",
                "Blank 2"
              ],
              "rows": [
                [
                  "Power",
                  "Medium",
                  "Medium"
                ],
                [
                  "Action",
                  "Fast",
                  "Moderate"
                ],
                [
                  "Under the same load",
                  "Bends mostly in the tip third",
                  "Bends into the middle third"
                ],
                [
                  "Suits",
                  "Single-hook softbaits, firm hooksets",
                  "Treble-hook lures, lobbed baits"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "If both really are the same power, they need about the same load to bend them by the same amount, and they bend in different places. Two “medium” labels, even from one maker, do not guarantee that, so compare the maker’s ratings or flex the blanks side by side. The shapes are shown in comparing fast and moderate rod blanks."
            }
          ]
        },
        {
          "heading": "Measuring power",
          "blocks": [
            {
              "type": "p",
              "text": "Power labels are not standard between makers. The Common Cents System, developed by Dr William Hanneman and used mostly for fly rods, measures power by counting the coins needed to deflect the tip by a third of the rod’s length, and converts that count to an Effective Rod Number. Batson publishes CCS data for its Rainshadow blanks. For most spinning and casting blanks, read the maker’s lure and line ratings instead; see reading a rod’s casting-weight rating."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 2 of the complete guide: choose a blank and compatible components."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Common Cents System: process (PDF)"
            },
            {
              "type": "p",
              "text": "Batson: Rainshadow blank CCS data"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "Rod Power vs Action Explained | K-Labs Studio",
      "metaDescription": "Rod power vs action: what each describes, a two-blank comparison of same power and different action, and the Common Cents System used to measure power.",
      "published": "2026-11-28"
    },
    {
      "id": "what-is-the-difference-between-single-foot-and-double-foot-guides",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Single-foot and double-foot rod guides",
      "seoTitle": "Single Foot vs Double Foot Rod Guides | K-Labs Studio",
      "summary": "A double-foot guide is wrapped at both ends and held firmly; a single-foot guide is lighter and lets more of the blank bend.",
      "metaDescription": "Single-foot vs double-foot rod guides: mass, blank flex, strength, where each is used, Fuji KL and KW examples, and what to check when swapping them.",
      "aliases": [
        "What is the difference between single-foot and double-foot guides?",
        "single foot vs double foot guides",
        "double foot guides",
        "single foot guides",
        "when to use double foot guides"
      ],
      "tags": [
        "guides",
        "components",
        "frames"
      ],
      "source": "Fuji: KW stainless guide specifications (PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_KW_stain.pdf) | Fuji: KL titanium guide specifications (PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/11/2022_KL_titanium.pdf) | Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf) | American Tackle: TiForged double-foot casting kit spacing (PDF) (https://www.americantackle.us/_files/ugd/8bdd64_7d4c307b983948e3a3bbfe6ddc2d52c9.pdf). Checked 27 Dec 2026.",
      "related": [
        "should-i-use-titanium-guide-frames",
        "can-i-replace-a-damaged-guide-ring",
        "what-does-guide-size-numbering-mean",
        "what-guides-work-for-a-spiral-wrapped-rod"
      ],
      "sections": [
        {
          "heading": "The difference",
          "blocks": [
            {
              "type": "p",
              "text": "A double-foot guide stands on two feet, one either side of the ring, and is wrapped at both. A single-foot guide stands on one foot with the ring cantilevered over the blank, so it needs one wrap. Fuji’s KW is a double-foot frame and its KL a single-foot frame; both appear in Fuji’s published layouts."
            }
          ]
        },
        {
          "heading": "Trade-offs",
          "blocks": [
            {
              "type": "table",
              "caption": "Single foot and double foot compared",
              "columns": [
                "Factor",
                "Single foot",
                "Double foot"
              ],
              "rows": [
                [
                  "Mass",
                  "Less frame and one wrap of thread and finish",
                  "More frame, two wraps"
                ],
                [
                  "Blank flex",
                  "Only one short stiff section on the blank",
                  "Two wraps and the frame bridge a longer length"
                ],
                [
                  "Holding",
                  "Relies on one wrap; the frame can be knocked sideways more easily",
                  "Held at both ends; resists knocks and twisting"
                ],
                [
                  "Typical use",
                  "Running guides on light spinning and casting rods",
                  "Butt and reduction positions, heavier rods, and where guides take knocks"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Those uses are tendencies, not rules. When you compare mass or stiffness, compare the same ring size, frame material and height: a titanium single foot and a stainless double foot differ in more than foot count. Fuji’s area-rod sets, for example, use single-foot KL frames at every reduction position, while American Tackle’s casting kit used in the K-Labs casting spacing worked example is double-foot throughout."
            }
          ]
        },
        {
          "heading": "Replacing one with the other",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Match the ring size and, above all, the ring height of the original at that position.",
                "Check the new footprint against the old wrap marks; a double foot needs a longer wrap.",
                "A change of foot type on one guide alone can look out of place; consider the guides either side."
              ]
            },
            {
              "type": "p",
              "text": "Ring heights and sizes are explained in what rod guide size numbers mean, titanium frames in whether to use titanium guide frames, and replacements in can a damaged guide ring be replaced."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: KW stainless guide specifications (PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: KL titanium guide specifications (PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "American Tackle: TiForged double-foot casting kit spacing (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-document-a-repair-before-starting",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Documenting a rod repair at intake",
      "summary": "Record the rod’s identity, its visible condition and the customer’s account before preparing a repair estimate or accepting work.",
      "aliases": [
        "How do I document a repair before starting?",
        "document a repair before starting",
        "How to document a repair before starting"
      ],
      "tags": [
        "maintenance",
        "workshop",
        "practice"
      ],
      "source": "St. Croix Rod, Service and Warranty (https://stcroixrods.com/pages/service-and-warranty) | Business.govt.nz, How to prepare a quote (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote)",
      "related": [
        "how-should-i-clean-saltwater-fishing-rods",
        "how-should-i-store-multi-piece-rods",
        "how-do-i-quote-a-rod-repair",
        "how-should-i-list-components-used-in-a-refurbishment"
      ],
      "sections": [
        {
          "heading": "Identify what arrived",
          "blocks": [
            {
              "type": "p",
              "text": "Record the make, model and serial number when they are legible. Take an overall photo and a close-up with a location reference, such as the second running guide from the tip. For a multi-piece rod, label which section is pictured and note which sections and accessories came in."
            }
          ]
        },
        {
          "heading": "Separate observation from history",
          "blocks": [
            {
              "type": "p",
              "text": "For example, write “insert missing from second runner” in the condition note and keep “owner noticed this after transport” in the customer history. That gives the workshop a useful description without turning an account of events into a diagnosis."
            }
          ]
        },
        {
          "heading": "Hand off a clear next step",
          "blocks": [
            {
              "type": "p",
              "text": "Use the intake record to agree which part is being assessed and whether the customer wants an estimate first. Keep the photos and the date with the job so the estimate and finished record refer to the same rod."
            }
          ]
        },
        {
          "heading": "A reusable intake line",
          "blocks": [
            {
              "type": "table",
              "caption": "Repair intake record, illustrative entry",
              "columns": [
                "Field",
                "Example"
              ],
              "rows": [
                [
                  "Date and job reference",
                  "12 March, REP-0317"
                ],
                [
                  "Rod",
                  "Maker, model and serial if legible; two-piece; tube and sock supplied"
                ],
                [
                  "Condition observed",
                  "Insert missing from second guide from the tip; frame intact"
                ],
                [
                  "Owner’s account",
                  "Noticed after transport"
                ],
                [
                  "Photos",
                  "Overall, close-up with position reference"
                ],
                [
                  "Requested",
                  "Estimate before work"
                ],
                [
                  "Next step",
                  "Quote replacement of one guide and rewrap"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "The intake record then feeds the time estimate and the quote; see estimating time for a rod repair and how to quote a rod repair."
            }
          ]
        }
      ],
      "seoTitle": "Rod Repair Intake Record: What to Write Down | K-Labs Studio",
      "metaDescription": "A rod repair intake record: identifying the rod, photographing the damage, separating observation from the owner’s account, and a reusable intake line.",
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-estimate-time-for-a-rod-repair",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Estimating bench time for a rod repair",
      "seoTitle": "How Long Does a Rod Repair Take? Estimating Time | K-Labs Studio",
      "summary": "Add up the hands-on stages, then the cure waits, which usually set the return date. The illustrative single guide is 65–100 minutes of work, two days elapsed.",
      "metaDescription": "Estimating time for a fishing rod repair: hands-on stages, cure waits that set the return date, an illustrative guide and tip-top breakdown, and contingency.",
      "aliases": [
        "How do I estimate time for a rod repair?",
        "estimate time for a rod repair",
        "how long does a rod repair take",
        "rod guide replacement time",
        "how long to replace a tip top"
      ],
      "tags": [
        "repairs",
        "workshop",
        "quoting"
      ],
      "source": "ProKöte instructions (PDF) | Flex Coat: tip top adhesive | business.govt.nz: how to prepare a quote. Figures are illustrative, not K-Labs records. Checked 27 Dec 2026.",
      "related": [
        "how-do-i-quote-a-rod-repair",
        "how-do-i-document-a-repair-before-starting",
        "can-i-replace-a-damaged-guide-ring",
        "how-long-should-i-wait-before-using-a-newly-finished-rod"
      ],
      "sections": [
        {
          "heading": "Two clocks: hands-on time and elapsed time",
          "blocks": [
            {
              "type": "p",
              "text": "A rod repair has two different durations. Hands-on time is what you charge for: inspecting, removing, fitting, wrapping and finishing. Elapsed time is when the customer gets the rod back, and it is usually set by the cure times of the finish and adhesive, plus any wait for parts. Estimate them separately and tell the customer both."
            }
          ]
        },
        {
          "heading": "An illustrative breakdown",
          "blocks": [
            {
              "type": "p",
              "text": "The figures below are illustrative, to show the method. They are not K-Labs records or a price list; replace them with your own times once you have measured a few jobs."
            },
            {
              "type": "table",
              "caption": "Illustrative estimate: replacing one running guide",
              "columns": [
                "Stage",
                "Hands-on (illustrative)",
                "Wait"
              ],
              "rows": [
                [
                  "Inspect the rod and identify the guide",
                  "10–15 min",
                  "Parts lead time, if not in stock"
                ],
                [
                  "Remove the guide and clean the blank",
                  "15–30 min",
                  "None"
                ],
                [
                  "Tape, align and wrap the new guide",
                  "15–30 min",
                  "None"
                ],
                [
                  "First coat of finish",
                  "10 min",
                  "ProKöte: 24 h before a second coat"
                ],
                [
                  "Second coat and final check",
                  "15 min",
                  "ProKöte: 24 h to full cure"
                ],
                [
                  "Total",
                  "65–100 min, about 1 to 1¾ hours",
                  "About 2 days plus parts"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "table",
              "caption": "Illustrative estimate: replacing a tip-top",
              "columns": [
                "Stage",
                "Hands-on (illustrative)",
                "Wait"
              ],
              "rows": [
                [
                  "Identify the tube and ring size",
                  "5–10 min",
                  "Parts lead time"
                ],
                [
                  "Remove the old tip-top and clean the tip",
                  "5–10 min",
                  "None"
                ],
                [
                  "Fit and align with hot-melt adhesive",
                  "10 min",
                  "Until cool; Flex Coat’s tip top adhesive is thermal"
                ],
                [
                  "Total",
                  "About 20 to 30 minutes",
                  "Same day, once parts are in"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Adding contingency",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Inspection often finds more: a second cracked ring, a lifted wrap, a loose ferrule. Quote the extra work on its own line rather than absorbing it.",
                "Older finishes can be slow to remove cleanly. Allow extra time on rods you did not build.",
                "Cold workshops slow every cure. ProKöte’s times assume 70–80 °F (about 21–27 °C).",
                "Matching thread colour on an older rod can take longer than the wrap itself."
              ]
            },
            {
              "type": "p",
              "text": "Business.govt.nz advises setting out what is and is not included in a quote, and how long it is valid. Note what you will do if inspection finds more damage, and the date you expect to hand the rod back. See how to quote a rod repair and how to document a repair before starting."
            }
          ]
        },
        {
          "heading": "Improving the estimate",
          "blocks": [
            {
              "type": "p",
              "text": "After each job, write down the actual hands-on time for each stage next to the estimate. After a handful of guide and tip-top jobs, your own figures will replace the illustrative ones. The replacement steps themselves are in can a damaged guide ring be replaced, and cure times in how long to wait before fishing a newly finished rod."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "ProKöte instructions (PDF)"
            },
            {
              "type": "p",
              "text": "Flex Coat: tip top adhesive"
            },
            {
              "type": "p",
              "text": "business.govt.nz: how to prepare a quote"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-quote-a-rod-repair",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Preparing a quote for a rod repair",
      "seoTitle": "How to Quote a Fishing Rod Repair | K-Labs Studio",
      "summary": "Quote a stated scope, name the parts, price the unknowns separately, and say what will trigger a call to the owner before any extra work is done.",
      "metaDescription": "How to quote a rod repair: a stated scope, quote types, an illustrative accepted repair line with a substitution, and the triggers for re-approval.",
      "aliases": [
        "How do I quote a rod repair?",
        "rod repair quote",
        "fishing rod repair price",
        "repair estimate",
        "quote vs estimate repair"
      ],
      "tags": [
        "business",
        "repairs",
        "quoting",
        "repair estimate"
      ],
      "source": "Business.govt.nz: how to prepare a quote (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-estimate-time-for-a-rod-repair",
        "how-to-price-a-custom-fishing-rod",
        "how-do-i-document-a-repair-before-starting",
        "when-is-replacement-better-than-repair",
        "how-should-i-list-components-used-in-a-refurbishment"
      ],
      "sections": [
        {
          "heading": "Choose the kind of quote",
          "blocks": [
            {
              "type": "p",
              "text": "Business.govt.nz describes three kinds: a fixed price, a fixed price plus that allows for changes, and an estimate where you charge for the actual work and materials. A simple guide replacement suits a fixed price. A repair where the damage under a wrap is unknown suits a fixed price plus, or an estimate, with the unknown stated."
            }
          ]
        },
        {
          "heading": "An illustrative accepted repair line",
          "blocks": [
            {
              "type": "table",
              "caption": "Example repair quote line, illustrative",
              "columns": [
                "Item",
                "Detail"
              ],
              "rows": [
                [
                  "Scope",
                  "Replace the second guide from the tip; rewrap to match the existing thread colour as closely as stock allows"
                ],
                [
                  "Part",
                  "Same model and size as the original"
                ],
                [
                  "Substitution",
                  "If that model is unavailable, the nearest frame in the same ring size and height, fitted only after the customer accepts it"
                ],
                [
                  "Included",
                  "Part, labour and finish; return courier quoted separately"
                ],
                [
                  "Re-approval trigger",
                  "Damage to the blank under the old wrap, or a second guide found loose"
                ],
                [
                  "Price",
                  "NZ$, stating whether GST is included"
                ],
                [
                  "Valid until",
                  "A stated date, for example 30 days from the quote"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "The trigger matters most. Say what you will do if you find more damage: stop, photograph it and contact the owner with a revised price before going on."
            }
          ]
        },
        {
          "heading": "Keep the accepted version",
          "blocks": [
            {
              "type": "p",
              "text": "Keep the version the owner accepts with the job. If they later ask for more, such as a full guide set, quote that as a new scope. Time is estimated as in estimating time for a rod repair, pricing in how to price a custom fishing rod, and the intake record in documenting a repair before starting. Whether to repair at all is in when to replace a rod part instead of repairing it."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Business.govt.nz: how to prepare a quote"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The example is illustrative."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-clean-saltwater-fishing-rods",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Cleaning a fishing rod after saltwater use",
      "seoTitle": "How to Clean a Fishing Rod After Saltwater Use | K-Labs Studio",
      "summary": "Rinse gently with fresh water, never a pressure jet, covering guides, seat threads and joins. Then wipe, dry fully and store unsealed.",
      "metaDescription": "Cleaning a rod after saltwater fishing: a gentle freshwater rinse, reel seat threads, guides, joins, cork and EVA grips, drying, and checks while you clean.",
      "aliases": [
        "How should I clean saltwater fishing rods?",
        "clean rod after saltwater",
        "rinse fishing rod",
        "saltwater rod care",
        "clean cork grip"
      ],
      "tags": [
        "care",
        "saltwater",
        "maintenance",
        "clean cork grip"
      ],
      "source": "Orvis: extending the life of your fly fishing equipment (https://www.orvis.co.uk/blogs/explore-orvis/fly-fishing-gear-maintenance-extending-the-life-of-your-equipment) | ONE&ONE: pack rod product care (https://www.oneandonefishing.com/pages/pack-rod-product-care) | Shimano Canada: FAQ, rod action and reel rinsing (https://fishshopcanada.shimano.com/pages/shimano-faq). Checked 27 Dec 2026.",
      "related": [
        "what-maintenance-should-customers-perform-on-custom-rods",
        "why-do-guides-crack-or-lose-inserts",
        "how-do-i-choose-between-cork-and-eva-grips",
        "how-should-i-store-multi-piece-rods"
      ],
      "sections": [
        {
          "heading": "After every saltwater trip",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Rinse the rod gently with fresh water from a tap or a hose on a light setting. Shimano says not to use high pressure to rinse reels, and the same caution makes sense for rods, since a jet can drive grit into seat threads and joins.",
                "Run water over every guide and the tip-top, and through the reel seat threads with the nut wound back.",
                "Separate multi-piece rods and rinse each join; do not force a gritty join apart or together.",
                "Wipe the rod with a soft cloth. Orvis suggests mild soap and a soft cloth for a periodic deeper clean, paying attention to guides and joins.",
                "Let every section dry fully before it goes into a bag or tube. ONE&ONE says to dry all sections thoroughly before storage, and to wax a join only once it is clean and completely dry. Use wax only where your rod maker recommends it for that joint."
              ]
            }
          ]
        },
        {
          "heading": "Grips",
          "blocks": [
            {
              "type": "table",
              "caption": "Cleaning cork and EVA grips",
              "columns": [
                "Grip",
                "How"
              ],
              "rows": [
                [
                  "Cork",
                  "Rinse, then a mild soap and a soft brush if needed; let it dry naturally, away from direct heat"
                ],
                [
                  "EVA",
                  "Rinse and wipe; mild soap lifts most dirt"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Check while you clean",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Run a cotton bud through the rings. A snag is a reason to inspect that ring closely under a magnifier: it can be a chip or crack, or a burr or salt crust.",
                "Look for rust or white salt deposits on guide frames, the seat and its hoods.",
                "Check the reel seat nut still turns freely."
              ]
            },
            {
              "type": "p",
              "text": "Cracked rings are covered in why guides crack or lose inserts, grips in choosing cork or EVA grips, storage in how to store multi-piece rods, and wider care in what maintenance customers should perform on custom rods."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 10 of the complete guide: inspect, test and care for the finished rod."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Orvis: extending the life of your fly fishing equipment"
            },
            {
              "type": "p",
              "text": "ONE&ONE: pack rod product care"
            },
            {
              "type": "p",
              "text": "Shimano Canada: FAQ, rod action and reel rinsing"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-handle-delivery-charges-on-a-custom-rod",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Quoting delivery charges for a custom rod",
      "seoTitle": "Shipping a Fishing Rod in NZ: Quoting Delivery | K-Labs Studio",
      "summary": "Price the packed rod, not the rod. A one-piece rod in a tube is usually longer than NZ Post’s 1.5 m parcel limit, so check the carrier’s long-item rules first.",
      "metaDescription": "Quoting delivery for a custom rod in NZ: packing in a tube, NZ Post’s 1.5 m length limit and oversize surcharge, collection vs courier, and the record.",
      "aliases": [
        "How should I handle delivery charges on a custom rod?",
        "shipping a fishing rod nz",
        "courier a fishing rod",
        "rod tube shipping",
        "oversize parcel nz"
      ],
      "tags": [
        "business",
        "delivery",
        "quoting",
        "courier a fishing rod"
      ],
      "source": "NZ Post: oversize sending limits and surcharges (https://www.nzpost.co.nz/business/shipping-in-nz/oversize-surcharge) | NZ Post: complying with our sending standards (https://www.nzpost.co.nz/business/shipping-in-nz/sending-standards). Checked 27 Dec 2026.",
      "related": [
        "how-to-price-a-custom-fishing-rod",
        "what-information-should-i-collect-before-quoting-a-custom-rod",
        "how-does-the-number-of-blank-sections-affect-a-rod",
        "how-should-i-prepare-a-customer-facing-invoice"
      ],
      "sections": [
        {
          "heading": "The length problem",
          "blocks": [
            {
              "type": "p",
              "text": "A rod is posted in a rigid tube, and the tube’s length decides the price. At 27 December 2026, NZ Post’s published parcel limits for domestic sending are 25 kg, 1.5 m in length and 0.125 m³ in volume, with an oversize surcharge of $30.00 plus GST on parcels that exceed them. The surcharge is not a promise that an oversize item will be accepted: NZ Post also says it may not pick up items over its limits. International sending has its own rules."
            },
            {
              "type": "table",
              "caption": "Packed length against NZ Post’s 1.5 m limit, illustrative and approximate",
              "columns": [
                "Rod",
                "Packed tube",
                "Within 1.5 m?"
              ],
              "rows": [
                [
                  "7 ft one-piece",
                  "About 2.2 m",
                  "No"
                ],
                [
                  "7 ft two-piece",
                  "About 1.15 m",
                  "Yes"
                ],
                [
                  "9 ft two-piece",
                  "About 1.45 m",
                  "Only just; measure the tube"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "For a long one-piece rod, ask carriers for their long-item service and price before quoting, or offer collection. Rates and limits change; check the carrier’s current page on the day you quote. Section count and packed length are covered in choosing between one-piece and multi-piece rods."
            }
          ]
        },
        {
          "heading": "Packing",
          "blocks": [
            {
              "type": "list",
              "items": [
                "A rigid tube, longer than the rod, with end caps taped on.",
                "The tip protected and the guides padded so they cannot rub through a sleeve.",
                "The tube’s outside length and weight measured after packing, for the quote."
              ]
            }
          ]
        },
        {
          "heading": "Recording the charge",
          "blocks": [
            {
              "type": "p",
              "text": "State on the quote whether delivery is included or charged separately, the method, and the destination. If the customer changes to collection, or the destination changes, update the quote before it is accepted. Pricing is covered in how to price a custom fishing rod, and what to ask before quoting in what to collect before quoting a custom rod."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Freight and Packaging are workshop cost inputs. Check the delivery line and the total the customer will see in the Customer Quote before sending it."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "NZ Post: oversize sending limits and surcharges"
            },
            {
              "type": "p",
              "text": "NZ Post: complying with our sending standards"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Carrier figures were read from the live page on the date shown and can change."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-list-components-used-in-a-refurbishment",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Recording components on a rod refurbishment",
      "seoTitle": "Refurbishment Parts Record: What to Write Down | K-Labs Studio",
      "summary": "List every component by position and outcome: kept, replaced or added, naming the exact replacement, so the next repair can see what was done.",
      "metaDescription": "How to record components on a rod refurbishment: a parts record by position, kept, replaced or added, with a sample table, and what to show the customer.",
      "aliases": [
        "How should I list components used in a refurbishment?",
        "refurbishment parts list",
        "rod refurbishment record",
        "record replaced guides",
        "repair parts record"
      ],
      "tags": [
        "records",
        "repairs",
        "refurbishment"
      ],
      "source": "Business.govt.nz: how to prepare an invoice (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-an-invoice). Checked 27 Dec 2026. K-Labs Studio build records.",
      "related": [
        "how-do-i-document-a-repair-before-starting",
        "how-do-i-quote-a-rod-repair",
        "what-should-be-included-in-a-rod-specification-sheet",
        "how-should-i-prepare-a-customer-facing-invoice"
      ],
      "sections": [
        {
          "heading": "A parts record by position",
          "blocks": [
            {
              "type": "p",
              "text": "A refurbishment changes some parts and keeps others. Record each by its position on the rod and what happened to it, so the record shows the rod as it left the bench. A sample, with illustrative parts:"
            },
            {
              "type": "table",
              "caption": "Sample refurbishment parts record, fictional maker and part codes",
              "columns": [
                "Position",
                "Before",
                "Outcome",
                "Fitted part"
              ],
              "rows": [
                [
                  "Tip-top",
                  "Cracked ring",
                  "Replaced",
                  "Example Co. TT6-5.5: ring 6, tube 5.5/64 in (about 2.2 mm)"
                ],
                [
                  "Guide 1 (from tip)",
                  "Sound",
                  "Kept, rewrapped",
                  "Original"
                ],
                [
                  "Guide 2",
                  "Insert loose",
                  "Replaced",
                  "Example Co. RG7, ring 7, same model as the original"
                ],
                [
                  "Butt guide",
                  "Sound",
                  "Kept",
                  "Original wrap"
                ],
                [
                  "Winding check",
                  "Missing",
                  "Added",
                  "Example Co. WC10 aluminium check, 10.0 mm bore"
                ],
                [
                  "Thread and finish",
                  "Faded",
                  "Replaced",
                  "Example Co. size A nylon, colour 027 navy; Example Co. finish, two coats"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "What to write for each part",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Position, counted from a stated end.",
                "Outcome: kept, kept and rewrapped, replaced or added.",
                "For a replacement: maker, model and size, or “unidentified” with measurements if the part has no markings.",
                "Anything the customer asked for that was not done, and why."
              ]
            },
            {
              "type": "p",
              "text": "Keep costs and margins in the workshop record, not the customer’s copy. Documenting the rod before work starts is covered in documenting a repair before starting, quoting in how to quote a rod repair, and the customer’s invoice in preparing a customer invoice for a custom rod."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Select the specific component and size from the library for each replacement, so the build record names the part used; record unidentified parts in the workshop notes."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Business.govt.nz: how to prepare an invoice"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-prepare-a-customer-facing-invoice",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Preparing a customer invoice for a custom rod",
      "seoTitle": "Invoicing a Custom Rod in NZ: GST Requirements | K-Labs Studio",
      "summary": "In New Zealand, what a GST-registered seller must show depends on the value: over $200, the GST number and amounts; over $1,000, the buyer’s details too.",
      "metaDescription": "How to prepare a custom rod invoice in NZ: Inland Revenue’s taxable supply information tiers ($200 and $1,000), describing the rod, and keeping the issued copy.",
      "aliases": [
        "How should I prepare a customer-facing invoice?",
        "tax invoice nz",
        "GST invoice requirements",
        "invoice custom rod",
        "taxable supply information"
      ],
      "tags": [
        "business",
        "invoicing",
        "gst"
      ],
      "source": "Inland Revenue: how taxable supply information for GST works (https://www.ird.govt.nz/gst/tax-invoices-for-gst/how-tax-invoices-for-gst-work) | Business.govt.nz: how to prepare an invoice (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-an-invoice). Checked 27 Dec 2026.",
      "related": [
        "how-should-i-record-a-customer-deposit",
        "how-to-price-a-custom-fishing-rod",
        "what-is-the-difference-between-a-quote-and-a-completed-build-record",
        "how-should-i-compare-component-cost-and-selling-price"
      ],
      "sections": [
        {
          "heading": "What Inland Revenue requires",
          "blocks": [
            {
              "type": "p",
              "text": "New Zealand calls the information on a GST invoice taxable supply information. Inland Revenue’s page sets out what it must show by the value of the supply. In summary, for a GST-registered seller:"
            },
            {
              "type": "table",
              "caption": "Taxable supply information by value, summarised from Inland Revenue",
              "columns": [
                "Supply value",
                "Must show"
              ],
              "rows": [
                [
                  "$200 or less",
                  "Seller’s name, date, description, and the amount"
                ],
                [
                  "Over $200 to $1,000",
                  "As above, plus the seller’s GST number and the GST amounts, or the GST-inclusive total with a statement that GST is included"
                ],
                [
                  "Over $1,000",
                  "If the buyer is GST registered: as above, plus the buyer’s name and one identifier, such as an address, phone, email or NZBN"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Inland Revenue also says taxable supply information must be provided to a GST-registered buyer within 28 days of a request for supplies over $200. These requirements are for standard-rated supplies; zero-rated and mixed supplies have extra requirements. This is a summary; check Inland Revenue’s taxable supply information guidance for your situation, or ask your accountant."
            }
          ]
        },
        {
          "heading": "Making it clear to the customer",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Describe the rod in terms the customer recognises, with the build reference.",
                "Show any deposit received and the balance due.",
                "Give the due date and how to pay.",
                "For more than one rod, one line per rod."
              ]
            },
            {
              "type": "p",
              "text": "Deposits are covered in recording a customer deposit, and pricing in how to price a custom fishing rod."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Preview the invoice before issuing it. Issuing saves a customer-facing copy; reprint that copy rather than issuing again, and use the Payment Statement to show later payments."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Inland Revenue: how taxable supply information for GST works"
            },
            {
              "type": "p",
              "text": "Business.govt.nz: how to prepare an invoice"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Inland Revenue requirements were summarised from the page as checked; they can change."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-record-a-customer-deposit",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Recording a customer deposit on a rod build",
      "seoTitle": "Taking and Recording a Deposit on a Custom Rod | K-Labs Studio",
      "summary": "State the deposit and when it is due on the quote, record each payment against the build when it arrives, and keep the balance visible until it is paid.",
      "metaDescription": "How to take and record a deposit on a custom rod: a simple deposit policy, what to record, a part-payment example, and matching payments to the build.",
      "aliases": [
        "How should I record a customer deposit?",
        "deposit custom rod",
        "rod build deposit",
        "part payment record",
        "deposit policy rod builder"
      ],
      "tags": [
        "business",
        "payments",
        "records"
      ],
      "source": "Business.govt.nz: how to prepare a quote (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote) | Business.govt.nz: how to prepare an invoice (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-an-invoice). Checked 27 Dec 2026.",
      "related": [
        "what-should-a-rod-build-confirmation-include",
        "how-should-i-prepare-a-customer-facing-invoice",
        "how-to-price-a-custom-fishing-rod",
        "what-is-the-difference-between-a-quote-and-a-completed-build-record"
      ],
      "sections": [
        {
          "heading": "A simple deposit policy",
          "blocks": [
            {
              "type": "list",
              "items": [
                "The deposit amount, or a percentage of the quote.",
                "When it is due, usually on acceptance and before parts are ordered.",
                "What it covers, such as the blank and components ordered for the customer.",
                "Whether it is refundable, and when."
              ]
            },
            {
              "type": "p",
              "text": "Put the policy on the quote, so the customer agrees to it when they accept."
            }
          ]
        },
        {
          "heading": "Recording payments",
          "blocks": [
            {
              "type": "table",
              "caption": "A part-payment example, illustrative figures",
              "columns": [
                "Date",
                "Entry",
                "Amount",
                "Balance"
              ],
              "rows": [
                [
                  "1 March",
                  "Quote accepted, deposit requested",
                  "$150.00 requested",
                  "$600.00"
                ],
                [
                  "2 March",
                  "Bank transfer received, ref. BUILD-1042",
                  "$100.00",
                  "$500.00"
                ],
                [
                  "5 March",
                  "Second transfer, ref. BUILD-1042",
                  "$50.00",
                  "$450.00"
                ],
                [
                  "On completion",
                  "Balance paid",
                  "$450.00",
                  "$0.00"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Record what was asked for and what was received separately, so a short payment is visible. Ask the customer to use the build reference on transfers, and record it with each payment."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Deposits and balance payments are recorded against a saved build. Check the payment status and balance after each one, and use the build reference to match the customer’s transfer. The build confirmation shows the payments received when it is produced. An issued invoice is a snapshot and does not change after a later payment, so use the Payment Statement to show payments made since. A payment recorded but not yet confirmed shows as pending until you confirm the money has arrived; see what a rod build confirmation should include and preparing a customer invoice for a custom rod."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Business.govt.nz: how to prepare a quote"
            },
            {
              "type": "p",
              "text": "Business.govt.nz: how to prepare an invoice"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-store-multi-piece-rods",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Storing a multi-piece fishing rod",
      "summary": "Store multi-piece rods with the sections dry and apart, in a sleeve and case long enough for the longest section without crowding the tip.",
      "aliases": [
        "How should I store multi-piece rods?",
        "store multi-piece rods",
        "How to store multi-piece rods"
      ],
      "tags": [
        "maintenance",
        "workshop",
        "practice"
      ],
      "source": "ONE&ONE, Pack Rod Product Care (https://www.oneandonefishing.com/pages/pack-rod-product-care) | Orvis, Extending the Life of Your Fly Fishing Equipment (https://www.orvis.co.uk/blogs/explore-orvis/fly-fishing-gear-maintenance-extending-the-life-of-your-equipment) | Orvis: extending the life of your fly fishing equipment (https://www.orvis.co.uk/blogs/explore-orvis/fly-fishing-gear-maintenance-extending-the-life-of-your-equipment) | ONE&ONE: pack rod product care (https://www.oneandonefishing.com/pages/pack-rod-product-care). Checked 27 Dec 2026.",
      "related": [
        "how-should-i-clean-saltwater-fishing-rods",
        "how-does-the-number-of-blank-sections-affect-a-rod"
      ],
      "sections": [
        {
          "heading": "Pack the rod dry",
          "blocks": [
            {
              "type": "p",
              "text": "After a trip, take the rod down in accordance with the maker’s directions. Check that the sections and sleeve are dry before packing. If the sleeve got wet in transit, remove the sections and let the sleeve dry separately."
            }
          ]
        },
        {
          "heading": "Give the tip room in its sleeve",
          "blocks": [
            {
              "type": "p",
              "text": "Use the sleeve pockets where provided to separate the sections, and choose a case that fits the longest one. Check the ends before closing the case so that the tip and guides are clear of the closure."
            }
          ]
        },
        {
          "heading": "Choose a suitable storage location",
          "blocks": [
            {
              "type": "p",
              "text": "Keep the packed rod in a dry place away from direct sun and where the case will stay clear of other gear. Before the next trip, confirm every section is there and inspect the joints and guides while the rod is out of the sleeve."
            }
          ]
        },
        {
          "heading": "Racks, heat and joins",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Rigged rods are best kept upright in a rack, or flat and fully supported, so no section stays bent under its own weight or a reel’s.",
                "Do not leave rods in a hot car or in direct sun for long; Orvis warns that heat can damage synthetic materials.",
                "Dry a wet sleeve open and separately before the rod goes back in; a damp rod should never be stored in a sealed sleeve or tube.",
                "Store sections apart and clean. ONE&ONE recommends keeping ferrule surfaces clean and dry, and applying ferrule wax only to a clean, dry join. Not every joint should be waxed; follow the rod maker’s advice for that model."
              ]
            },
            {
              "type": "p",
              "text": "Joins that loosen in use are covered in why a ferrule joint loosens during fishing, and cleaning after salt water in cleaning a fishing rod after saltwater use."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Orvis: extending the life of your fly fishing equipment"
            },
            {
              "type": "p",
              "text": "ONE&ONE: pack rod product care"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "How to Store Multi-Piece Fishing Rods | K-Labs Studio",
      "metaDescription": "How to store a multi-piece fishing rod: drying sections and sleeves, racks, heat in cars, protecting the joins, and checks before the next trip.",
      "published": "2026-11-28"
    },
    {
      "id": "what-information-should-i-collect-before-quoting-a-custom-rod",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What to ask before quoting a custom rod",
      "summary": "Gather the intended fishing setup, fit preferences, scope and delivery details before pricing the custom build.",
      "aliases": [
        "What information should I collect before quoting a custom rod?"
      ],
      "tags": [
        "studio",
        "workflow",
        "records"
      ],
      "source": "St. Croix Rod, Mojo Bass model specifications (https://stcroixrods.com/products/mojo-bass) | Business.govt.nz, How to prepare a quote (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote) | K-Labs Studio, Lifecycle and customer documents (K-Labs Studio source dfa17b0: js/ui.js:15426,15457,15484,15512; README.md:24)",
      "related": [
        "how-should-i-compare-component-cost-and-selling-price",
        "what-should-a-rod-build-confirmation-include",
        "how-should-i-record-a-customer-deposit",
        "what-should-be-included-in-a-rod-specification-sheet",
        "how-to-price-a-custom-fishing-rod"
      ],
      "sections": [
        {
          "heading": "Ask how the rod will be fished",
          "blocks": [
            {
              "type": "p",
              "text": "Get the technique, intended reel and line arrangement, and the lure or rig the customer normally casts. Ask what they want to keep or change from a rod they already use. A specific reel and familiar handle give the builder a better brief than a finish colour alone."
            }
          ]
        },
        {
          "heading": "Separate decisions from options",
          "blocks": [
            {
              "type": "p",
              "text": "Write down the agreed blank or intended specification, handle arrangement and any essential components. Put undecided items on a list, with alternatives if useful. If a component choice can materially change cost, keep it visible before sending a price."
            }
          ]
        },
        {
          "heading": "Confirm the commercial details",
          "blocks": [
            {
              "type": "p",
              "text": "Record the customer details, estimated timing, delivery method and any deposit arrangement to include in the quote. Read back the key scope and assumptions before treating the document as ready for the customer."
            }
          ]
        },
        {
          "heading": "An intake form",
          "blocks": [
            {
              "type": "table",
              "caption": "Custom rod intake",
              "columns": [
                "Field",
                "Required before quoting?",
                "Example"
              ],
              "rows": [
                [
                  "Customer and contact",
                  "Yes",
                  "Name, phone, email"
                ],
                [
                  "Fishing job",
                  "Yes",
                  "Softbaits from a boat, 5–10 m of water"
                ],
                [
                  "Reel, line and leader",
                  "Yes",
                  "Reel model, braid strength, leader and knot"
                ],
                [
                  "Lures or rig, weighed",
                  "Yes",
                  "Jig heads 1/4–3/8 oz (7–11 g) with 4 in plastics, weighed rigged: 11–16 g (illustrative)"
                ],
                [
                  "Length and pieces",
                  "Yes",
                  "7 ft, two-piece for the car"
                ],
                [
                  "Handle and seat",
                  "Preferred",
                  "Split grip, butt-to-seat as an existing rod"
                ],
                [
                  "Guides and finish",
                  "Can be undecided",
                  "Titanium or stainless frames, thread colours"
                ],
                [
                  "Budget",
                  "Preferred",
                  "A range, to steer component choices"
                ],
                [
                  "Timing and delivery",
                  "Yes",
                  "Needed by a date; collection or courier"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Mark anything still open as undecided on the quote, with the options and their prices, so the accepted quote shows what was chosen. Business.govt.nz suggests quoting a provisional amount where details are not yet final."
            }
          ]
        }
      ],
      "seoTitle": "Custom Rod Quote Intake: What to Ask the Customer | K-Labs Studio",
      "metaDescription": "An intake form for quoting a custom rod: required details, preferences, and undecided choices to resolve before the price is sent.",
      "published": "2026-11-28"
    },
    {
      "id": "what-is-the-difference-between-a-quote-and-a-completed-build-record",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "A rod quote versus a completed build record",
      "seoTitle": "Rod Build Quote vs Completed Build Record | K-Labs Studio",
      "summary": "The quote is what was proposed and accepted; the build record is what was actually built. Keep both, and record every agreed change between them.",
      "metaDescription": "A custom rod quote versus the completed build record: what each is for, an example of a changed guide between them, and how to keep the two traceable.",
      "aliases": [
        "What is the difference between a quote and a completed build record?",
        "quote vs build record",
        "build summary",
        "rod build documentation",
        "changes after quote"
      ],
      "tags": [
        "records",
        "quoting",
        "documents"
      ],
      "source": "Business.govt.nz: how to prepare a quote (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote). Checked 27 Dec 2026.",
      "related": [
        "what-should-a-rod-build-confirmation-include",
        "what-should-be-included-in-a-rod-specification-sheet",
        "how-do-i-quote-a-rod-repair",
        "how-should-i-prepare-a-customer-facing-invoice"
      ],
      "sections": [
        {
          "heading": "Two documents, two jobs",
          "blocks": [
            {
              "type": "table",
              "caption": "Quote and build record",
              "columns": [
                "",
                "Quote",
                "Completed build record"
              ],
              "rows": [
                [
                  "Purpose",
                  "The proposal the customer accepts",
                  "The rod as built and handed over"
                ],
                [
                  "When",
                  "Before work starts",
                  "At handover"
                ],
                [
                  "Parts",
                  "The parts intended",
                  "The parts actually fitted"
                ],
                [
                  "Price",
                  "The agreed price",
                  "Not needed; the invoice carries it"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "An example change",
          "blocks": [
            {
              "type": "p",
              "text": "The accepted quote lists a size 6 running guide. The model is out of stock, and the customer agrees by email to the same frame in size 7. The quote stays as accepted. The agreed change is recorded against it with the date and the customer’s approval. Because the size changed, the line path, knot clearance and frame fit through that guide are checked again before the rod is signed off. The completed build record lists the size 7 guide that was fitted. Anyone reading the three later can see what was planned, what was agreed and what was built."
            },
            {
              "type": "p",
              "text": "Business.govt.nz describes fixed-price quotes, fixed-price-plus quotes that allow for changes, and estimates that charge actual costs. Whichever you use, say on the quote how changes will be agreed."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Studio’s customer documents for a build run Customer Quote, Build Confirmation and Build Summary, with the Customer Invoice issued for the charge. Check which stage a build is at before sending a document. What each contains is covered in what a rod build confirmation should include and what to include on a rod specification sheet."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Business.govt.nz: how to prepare a quote"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-should-a-rod-build-confirmation-include",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What a rod build confirmation should include",
      "seoTitle": "Custom Rod Build Confirmation: What to Include | K-Labs Studio",
      "summary": "Confirm the rod the customer approved: the main parts and choices, the expected completion, how it will be handed over, the total and any payment received.",
      "metaDescription": "What a custom rod build confirmation should include, with a fictional example: rod and key components, timing, handover, price, deposit and agreed changes.",
      "aliases": [
        "What should a rod build confirmation include?",
        "build confirmation",
        "order confirmation custom rod",
        "confirm rod order",
        "rod build order"
      ],
      "tags": [
        "records",
        "documents",
        "customers"
      ],
      "source": "Business.govt.nz: how to prepare a quote (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote). Checked 27 Dec 2026.",
      "related": [
        "what-is-the-difference-between-a-quote-and-a-completed-build-record",
        "how-should-i-record-a-customer-deposit",
        "what-information-should-i-collect-before-quoting-a-custom-rod",
        "how-should-i-handle-delivery-charges-on-a-custom-rod"
      ],
      "sections": [
        {
          "heading": "What to include",
          "blocks": [
            {
              "type": "table",
              "caption": "A fictional build confirmation",
              "columns": [
                "Section",
                "Example"
              ],
              "rows": [
                [
                  "Customer and reference",
                  "J. Smith, build BUILD-1042"
                ],
                [
                  "The rod",
                  "7 ft 0 in two-piece softbait spinning rod, 6–15 g"
                ],
                [
                  "Key choices",
                  "Reel seat model and colour, guide set, grip material, thread colours"
                ],
                [
                  "Timing",
                  "Expected completion about four weeks after the deposit"
                ],
                [
                  "Handover",
                  "Collection, or courier to a stated address"
                ],
                [
                  "Price",
                  "Agreed total $600.00; received $150.00 (2 and 5 March); balance $450.00 due on completion"
                ],
                [
                  "Changes",
                  "Any change agreed since the quote, with the date"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Put the choices the customer cared about where they will see them first. If they agonised over the thread colour, it belongs near the top."
            }
          ]
        },
        {
          "heading": "Before sending",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Compare it line by line with the accepted quote.",
                "Check the deposit position, so the balance is right.",
                "Check the delivery method and charge, if any."
              ]
            },
            {
              "type": "p",
              "text": "How the quote and the final record differ is covered in a rod quote versus a completed build record, deposits in recording a customer deposit, and delivery in quoting delivery charges for a custom rod."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Preview the Build Confirmation from the active build before sending it."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Business.govt.nz: how to prepare a quote"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The example is fictional."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-should-be-included-in-a-rod-specification-sheet",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What to include on a rod specification sheet",
      "seoTitle": "Rod Specification Sheet: A Field-by-Field Template | K-Labs Studio",
      "summary": "Enough to rebuild or repair the rod: blank, ratings, handle layout, every guide and its position, wraps and finish, with units and datum.",
      "metaDescription": "A field-by-field rod specification sheet template: blank, ratings, handle and reel seat, guide positions with datum, wraps, finish and handover notes.",
      "aliases": [
        "What should be included in a rod specification sheet?",
        "rod spec sheet",
        "rod build sheet template",
        "custom rod specification",
        "build record template"
      ],
      "tags": [
        "records",
        "templates",
        "documents"
      ],
      "source": "Business.govt.nz: how to prepare a quote (https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote). Checked 27 Dec 2026. K-Labs complete guide, first-build worksheet.",
      "related": [
        "what-is-the-difference-between-a-quote-and-a-completed-build-record",
        "how-should-i-measure-guide-positions",
        "how-should-i-record-measurements-in-millimetres-and-inches",
        "how-should-i-test-a-completed-rod-before-delivery"
      ],
      "sections": [
        {
          "heading": "A field-by-field template",
          "blocks": [
            {
              "type": "table",
              "caption": "Rod specification sheet",
              "columns": [
                "Field",
                "What to record"
              ],
              "rows": [
                [
                  "Rod",
                  "Reference, customer, build date"
                ],
                [
                  "Blank",
                  "Maker, model, length, pieces, colour"
                ],
                [
                  "Ratings",
                  "Lure and line ratings as the maker publishes them, with units"
                ],
                [
                  "Handle",
                  "Each part from the butt, its length and material; butt-to-seat dimension, naming the seat face measured to"
                ],
                [
                  "Reel seat",
                  "Model and size, position, reel used for fitting"
                ],
                [
                  "Guides",
                  "Each guide from the tip: model, ring size, frame, foot type, distance from the datum, and its angle on a spiral layout"
                ],
                [
                  "Tip-top",
                  "Model, ring size and tube size, in 64ths of an inch with millimetres"
                ],
                [
                  "Datum",
                  "Where positions are measured from, such as the tip-top ring"
                ],
                [
                  "Wraps",
                  "Thread make and colour, decorative patterns"
                ],
                [
                  "Finish",
                  "Product and number of coats"
                ],
                [
                  "Checks",
                  "Static check, cast test and handover check, with the date"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "State the datum and units on the sheet itself. A guide position without its datum cannot be reproduced; see how to measure guide positions and recording measurements in millimetres and inches."
            }
          ]
        },
        {
          "heading": "Workshop and customer copies",
          "blocks": [
            {
              "type": "p",
              "text": "The workshop copy can carry substitutions, measurements and notes; the customer’s copy needs the identity of the rod and its parts. Neither needs costs. The complete guide’s first-build worksheet is a blank version of this sheet for a first build. The difference from the quote is in a rod quote versus a completed build record, and the final checks in checking a completed rod before customer handover."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Business.govt.nz: how to prepare a quote"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-choose-a-rod-blank-for-a-particular-lure",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing a rod blank for a particular lure",
      "seoTitle": "Choosing a Rod Blank for Your Lure Weight | K-Labs Studio",
      "summary": "Weigh the rig you will actually cast, then choose a blank whose lure range takes it comfortably inside, not at either end, with the action the lure needs.",
      "metaDescription": "How to choose a rod blank for a lure: weighing the whole rig, two worked examples against CTS Air ranges, why the middle of the range suits best, and action.",
      "aliases": [
        "How do I choose a rod blank for a particular lure?",
        "blank for softbaits",
        "what rod for 1/2 oz lures",
        "choose rod by lure weight",
        "softbait rod blank"
      ],
      "tags": [
        "blanks",
        "selection",
        "lures"
      ],
      "source": "CTS: Air blank series, models, lengths and pieces (https://ctsfishing.com/product/cts-air/) | Lamiglas: line rating, power and lure rating explained (https://www.lamiglas.com/pages/rod-education) | K-Labs: softbait rod jighead weight guide (https://klabs.co.nz/softbait-rod-jighead-weight-nz/). Checked 27 Dec 2026.",
      "related": [
        "what-does-a-rod-s-casting-weight-rating-tell-me",
        "how-do-i-compare-fast-and-moderate-action-blanks",
        "how-should-i-choose-a-blank-length",
        "how-do-i-decide-whether-a-blank-suits-braid"
      ],
      "sections": [
        {
          "heading": "Weigh the whole rig",
          "blocks": [
            {
              "type": "p",
              "text": "A lure-weight rating applies to everything hanging from the tip when you cast: jig head, soft plastic, any sinker or trace. Weigh the rig you will actually fish on kitchen scales, in grams."
            }
          ]
        },
        {
          "heading": "Two worked examples",
          "blocks": [
            {
              "type": "table",
              "caption": "Example rigs against CTS Air lure ranges",
              "columns": [
                "Rig",
                "Total weight",
                "CTS Air range that suits"
              ],
              "rows": [
                [
                  "1/4 oz jig head (7 g) with a 4 in soft plastic (about 3 g)",
                  "About 10 g",
                  "A04, 6–15 g"
                ],
                [
                  "5/8 oz jig head (18 g) with a 5 in soft plastic (about 6 g)",
                  "About 24 g",
                  "A06, 10–30 g"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "The soft-plastic weights are illustrative; weigh your own. The ranges are those CTS lists for its Air models. The 24 g rig sits above the middle of the A06 range, which is 20 g, but well inside it; the A08, at 20–50 g, would put it near the bottom."
            }
          ]
        },
        {
          "heading": "Aim for the middle of the range",
          "blocks": [
            {
              "type": "p",
              "text": "A common convention is to choose a blank whose range puts your usual rig in the middle, not at either end. Near the bottom, the blank will not load well; Lamiglas notes that too light a lure gives a shorter cast. Near the top, the cast becomes sluggish and the rod is closer to its limit. This is a rule of thumb, not a published specification."
            }
          ]
        },
        {
          "heading": "Then the action",
          "blocks": [
            {
              "type": "p",
              "text": "A fast blank suits single-hook softbaits and jigs; a moderate one suits trebles and slower lures. See comparing fast and moderate rod blanks and reading a rod’s casting-weight rating. Length is covered in choosing a blank length. K-Labs’ jighead weight guide gives New Zealand softbait rigs and depths."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CTS: Air blank series, models, lengths and pieces"
            },
            {
              "type": "p",
              "text": "Lamiglas: line rating, power and lure rating explained"
            },
            {
              "type": "p",
              "text": "K-Labs: softbait rod jighead weight guide"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. CTS models are examples, not endorsements."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-choose-between-cork-and-eva-grips",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing between cork and EVA rod grips",
      "seoTitle": "Cork vs EVA Rod Grips: Which Should You Choose? | K-Labs Studio",
      "summary": "EVA suits salt, boats and hard use: tough, easy to clean and holds when wet. Cork is warm and light but needs more care. Choose by where the rod will be fished.",
      "metaDescription": "Cork or EVA rod grips: feel, weight, wet grip, durability, cleaning, repair and cost compared, with cork grades and EVA densities, and how to fit either.",
      "aliases": [
        "How do I choose between cork and EVA grips?",
        "choose between cork and eva grips",
        "cork vs EVA grips",
        "best rod grip material",
        "EVA or cork for saltwater"
      ],
      "tags": [
        "grips",
        "handles",
        "materials"
      ],
      "source": "American Tackle: EVA and cork foregrips | K-Labs, Getting a grip on grips (https://klabs.co.nz/getting-a-grip-on-grips/) | K-Labs, Fitting grips to a reel seat (https://klabs.co.nz/how-to-fit-fishing-rod-grips-correctly-building-a-seamless-connection-between-grip-and-reel-seat/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-choose-the-correct-reel-seat-size",
        "how-do-i-measure-reel-seat-position",
        "should-i-use-an-exposed-blank-reel-seat",
        "how-do-i-check-rod-balance-before-bonding-grips",
        "how-to-remove-dents-from-eva-fishing-rod-grips"
      ],
      "sections": [
        {
          "heading": "The short answer",
          "blocks": [
            {
              "type": "p",
              "text": "For saltwater, boat, surf and heavy rods, EVA is usually the practical choice: it copes well with water and knocks and cleans easily, though sun and age still wear it. For freshwater, fly and light finesse rods, cork is the traditional choice for its warmth and light weight, if you are willing to look after it. Both work well when the grip is the right shape and size for the hand."
            }
          ]
        },
        {
          "heading": "Cork and EVA compared",
          "blocks": [
            {
              "type": "table",
              "caption": "Cork and EVA grips",
              "columns": [
                "Property",
                "Cork",
                "EVA foam"
              ],
              "rows": [
                [
                  "Feel",
                  "Warm, natural, firm",
                  "Soft to hard, depending on density"
                ],
                [
                  "Weight",
                  "Light",
                  "Light; American Tackle calls its EVA remarkably light"
                ],
                [
                  "Wet grip",
                  "Good",
                  "Good"
                ],
                [
                  "Durability",
                  "Can chip, pit and wear",
                  "American Tackle describes its EVA as durable and chip-resistant"
                ],
                [
                  "Cleaning",
                  "Gentle cleaning; can stain",
                  "Easy to clean; does not absorb water"
                ],
                [
                  "Repair",
                  "Pits can be filled; worn cork can be refinished",
                  "Damage is harder to repair invisibly"
                ],
                [
                  "Cost",
                  "Higher grades are expensive",
                  "Generally cheaper"
                ],
                [
                  "Choice",
                  "Grades from Flor (best) down to A or B",
                  "Densities from soft to hard, and colours"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "K-Labs’ grips article ranks cork from Flor grade, with very few imperfections, through AAA and AA to A or B grade, which use more filler. It describes EVA in soft, medium and hard densities, with hard EVA often chosen for jigging and offshore rods. Shrink-tube, carbon and Hypalon grips are other options for particular rods."
            }
          ]
        },
        {
          "heading": "Choosing by application",
          "blocks": [
            {
              "type": "table",
              "caption": "A starting recommendation",
              "columns": [
                "Rod",
                "Usual choice",
                "Why"
              ],
              "rows": [
                [
                  "Saltwater spin and jig, boat rods",
                  "Hard EVA, or shrink tube",
                  "Toughness, cleaning, no water uptake"
                ],
                [
                  "Surf rods",
                  "EVA or shrink tube",
                  "Sand, salt and long handles"
                ],
                [
                  "Freshwater finesse and trout",
                  "Cork",
                  "Light weight and feel"
                ],
                [
                  "Fly rods",
                  "Cork",
                  "Tradition, weight and shaping"
                ],
                [
                  "General-purpose softbait rods",
                  "Either",
                  "Choose by feel and look"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Fitting either material",
          "blocks": [
            {
              "type": "p",
              "text": "The material decision comes before the fit, but the fit decides how the handle feels. Read the bore for the exact part: American Tackle’s EVA listing, for example, gives each foregrip’s length, hole size and outside diameter. Compare the bore with the blank where the grip will sit, and ream it if needed."
            },
            {
              "type": "steps",
              "items": [
                "Dry-fit the foregrip and rear grip with the reel seat and reel in place.",
                "Hold the rod as you will fish it, with dry and wet hands, and check where fingers cross the grip-to-seat join.",
                "Record the material, part number and finished profile, so a repair or reorder matches."
              ]
            },
            {
              "type": "p",
              "text": "Grip material changes the balance point, so see how to check rod balance before bonding grips. Reaming and bonding are covered in the complete guide’s grip reamers chapter and handle assembly chapter, and K-Labs’ article on fitting grips to a reel seat covers the join."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "American Tackle: EVA foam foregrips"
            },
            {
              "type": "p",
              "text": "American Tackle: cork foregrips"
            },
            {
              "type": "p",
              "text": "K-Labs: getting a grip on grips"
            },
            {
              "type": "p",
              "text": "K-Labs: fitting grips to a reel seat"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Products named are examples, not endorsements."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-choose-the-correct-reel-seat-size",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing the correct reel seat size",
      "seoTitle": "Reel Seat Sizes Explained: How to Choose | K-Labs Studio",
      "summary": "A seat’s size is close to its bore in millimetres. Choose one that fits the reel foot and the hand, then make up the gap to the blank with an arbor.",
      "metaDescription": "How to choose a reel seat size: Fuji DPS sizes and bores, matching the reel foot, the hand and the blank, and when an arbor or a smaller seat is the answer.",
      "aliases": [
        "How do I choose the correct reel seat size?",
        "reel seat size chart",
        "reel seat sizes",
        "what size reel seat do I need",
        "Fuji DPS sizes"
      ],
      "tags": [
        "reel-seats",
        "components",
        "handles"
      ],
      "source": "Fuji: DPS spinning pipe seat specifications (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf) | Fuji: SKSS and SKTS skeleton reel seats (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_SKSS_SKTS.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-are-reel-seat-arbors-and-why-are-they-used",
        "why-does-my-reel-loosen-in-the-seat",
        "should-i-use-an-exposed-blank-reel-seat",
        "how-do-i-measure-a-blank-s-diameter-accurately"
      ],
      "sections": [
        {
          "heading": "What the size number means",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji names its pipe seats by size, and the size is close to the seat’s bore in millimetres. The figures below are from its DPS spinning seat sheet."
            },
            {
              "type": "table",
              "caption": "Fuji DPS spinning seats, in millimetres",
              "columns": [
                "Size",
                "Bore",
                "Body outside",
                "Overall length"
              ],
              "rows": [
                [
                  "16",
                  "15.5",
                  "18.3",
                  "105.0"
                ],
                [
                  "17",
                  "17.0",
                  "20.0",
                  "119.0"
                ],
                [
                  "18",
                  "18.0",
                  "21.0",
                  "124.0"
                ],
                [
                  "20",
                  "20.0",
                  "23.0",
                  "129.0"
                ],
                [
                  "22",
                  "22.0",
                  "25.0",
                  "129.0"
                ],
                [
                  "24",
                  "24.0",
                  "27.0",
                  "137.0"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Fuji does not tie each size to a reel size. Larger seats suit larger reels and hands, but the reel foot and the grip feel decide, not a chart."
            }
          ]
        },
        {
          "heading": "Three fits to check",
          "blocks": [
            {
              "type": "table",
              "caption": "Choosing a seat size",
              "columns": [
                "Fit",
                "Check",
                "If it is wrong"
              ],
              "rows": [
                [
                  "Reel foot",
                  "Lock the actual reel in the seat; the foot should sit fully under both hoods with adjustment left",
                  "Try the next size or another model; Fuji warns some reel feet will not fit some seats"
                ],
                [
                  "Hand",
                  "Hold the dry-fitted seat and grips in the fishing grip",
                  "A smaller or larger body changes the feel more than any other choice"
                ],
                [
                  "Blank",
                  "Compare the bore with the blank at the seat position",
                  "Make up the gap with an arbor; the bore must not be smaller than the blank"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "A seat bore larger than the blank is normal: an arbor fills the space, as explained in what reel-seat arbors do. Measure the blank as described in measuring a blank diameter accurately."
            }
          ]
        },
        {
          "heading": "Other seat types",
          "blocks": [
            {
              "type": "p",
              "text": "Exposed-blank seats such as Fuji’s SKSS and SKTS are sized the same way, in 16 and 17, but come as separate parts whose spacing is set by the reel foot; see choosing an exposed-blank reel seat. If a reel works loose later, see why a reel loosens in its seat."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 2 of the complete guide: choose a blank and compatible components."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: DPS spinning pipe seat specifications (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: SKSS and SKTS skeleton reel seats (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-compare-guide-sets-by-total-weight",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Comparing rod guide sets by total weight",
      "summary": "Weigh each set, but look at where the weight sits: grams near the tip matter more than the total, because they move furthest and fastest.",
      "aliases": [
        "How do I compare guide sets by total weight?",
        "compare guide sets by total weight",
        "How to compare guide sets by total weight"
      ],
      "tags": [
        "components",
        "materials"
      ],
      "source": "OpenStax, University Physics Volume 1, Conditions for Static Equilibrium (https://openstax.org/books/university-physics-volume-1/pages/12-1-conditions-for-static-equilibrium) | Fuji Kogyo, Torzite ring geometry (https://www.fujitackle.com/fujitackle/onlyone/torzite/)",
      "related": [
        "how-do-i-choose-guide-ring-material",
        "how-do-i-select-a-tip-top-guide",
        "how-should-i-measure-guide-positions"
      ],
      "sections": [
        {
          "heading": "Compare the same inventory",
          "blocks": [
            {
              "type": "p",
              "text": "Set out the exact guides in order from stripper to tip. Tare a tray and weigh each complete set with its intended top. Make a note of which pieces you counted. Quoted weights for a single guide and a full set answer different purchasing questions."
            }
          ]
        },
        {
          "heading": "Weight near the tip matters most",
          "blocks": [
            {
              "type": "p",
              "text": "The tip moves furthest and fastest on every cast and every flick of the rod, so a gram there does more than a gram near the reel. It slows recovery and makes the rod feel heavier in the hand. Two sets with the same total can therefore fish quite differently."
            },
            {
              "type": "table",
              "caption": "Two guide sets with the same total weight, illustrative figures",
              "columns": [
                "",
                "Set A",
                "Set B"
              ],
              "rows": [
                [
                  "Butt and reduction guides",
                  "3.0 g",
                  "1.8 g"
                ],
                [
                  "Running guides and tip-top, tip side",
                  "2.0 g",
                  "3.2 g"
                ],
                [
                  "Total",
                  "5.0 g",
                  "5.0 g"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Set A puts its weight near the reel and keeps the tip light; set B does the opposite. On the scales they tie; on the rod, set A will usually feel lighter in the tip and is likely to settle sooner, assuming the same stations on the same blank. Damping and exactly where each gram sits also matter. Record the tip-side subtotal as well as the total. Recovery is explained in what blank recovery speed describes."
            }
          ]
        },
        {
          "heading": "Keep the positions beside the weights",
          "blocks": [
            {
              "type": "p",
              "text": "Write down the frame, ring and station for the pieces changed between sets. For example, a lighter tip and a heavier stripper could give close total weights while changing the parts fitted at opposite ends of the rod. The total alone leaves that difference hidden."
            }
          ]
        },
        {
          "heading": "Carry the clearance check forward",
          "blocks": [
            {
              "type": "p",
              "text": "Keep the candidate set’s clear openings on the bench sheet alongside the measured weights. If the lighter option changes the smallest opening, check the line and leader connection before settling the parts list."
            }
          ]
        }
      ],
      "seoTitle": "Comparing Rod Guide Sets by Weight | K-Labs Studio",
      "metaDescription": "Why the weight of guides near the tip matters more than a set’s total, with two sets of equal total weight compared, and how to weigh and record a guide set.",
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-measure-reel-seat-position",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Measuring reel seat position on a rod blank",
      "summary": "Use the finished butt and a named seat edge as your measurement references so the same handle layout can be fitted again.",
      "aliases": [
        "How do I measure reel-seat position?",
        "measure reel-seat position",
        "How to measure reel-seat position"
      ],
      "tags": [
        "reel",
        "seats",
        "grip",
        "layout"
      ],
      "source": "Flex Coat, Cork Ring Clamp and handle assembly instructions (https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf) | K-Labs, Studio Build Details and Guide Setup (K-Labs Studio: index.html:719,987; js/ui.js:17105) | Fuji Kogyo, BRC and BRC-GC butt caps (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/10/2022_BRC_BRC-GC.pdf) | American Tackle: TiForged double-foot spinning kit spacing, with rear-grip lengths (PDF) (https://www.americantackle.us/_files/ugd/8bdd64_871a674de70a463c885ee58f01551c87.pdf). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-choose-the-correct-reel-seat-size",
        "should-i-use-an-exposed-blank-reel-seat",
        "what-are-reel-seat-arbors-and-why-are-they-used",
        "how-should-i-measure-guide-positions",
        "should-i-position-the-reel-seat-before-spacing-guides"
      ],
      "sections": [
        {
          "heading": "Pick two physical points",
          "blocks": [
            {
              "type": "p",
              "text": "One repeatable dimension runs from the finished butt to the rear face of the seat where the rear grip meets it. Fit the intended butt cap or fighting butt during the mock-up so both reference points are present."
            }
          ]
        },
        {
          "heading": "Make the reference portable",
          "blocks": [
            {
              "type": "p",
              "text": "Write the direction and units with the distance on the build sheet. If a customer supplies a favourite rod, use the same two reference points on the old and new handle. A number taken to the middle of the reel foot needs its own label."
            }
          ]
        },
        {
          "heading": "Starting lengths and butt caps",
          "blocks": [
            {
              "type": "figure",
              "src": "/assets/knowledge/reel-seat-position.svg",
              "alt": "Two handles with the same rear grip. With an 18 mm butt cap the butt-to-seat dimension is 254 mm; with a 40 mm cap it is 276 mm.",
              "caption": "The butt cap is part of the dimension. Keep the grip length and change the cap, and the seat moves relative to the finished butt.",
              "width": 720,
              "height": 300
            },
            {
              "type": "p",
              "text": "American Tackle’s charts assume a rear grip of 10 in (254 mm) for a 7 ft spinning or casting rod, rising to 12 in (305 mm) at 8 ft; treat these as starting points. If you copy a dimension from an angler’s favourite rod, note its butt cap. Decide which you are copying. Keep the same grip length with a cap that projects 15 mm further, and the seat ends up 15 mm further from the finished butt. Keep the same distance from the finished butt, and the grip must be 15 mm shorter."
            }
          ]
        },
        {
          "heading": "Recheck before setting guide positions",
          "blocks": [
            {
              "type": "p",
              "text": "Check the distance with the butt hardware and the seat in their finished dry-fit positions. In Studio Build Details, enter the distance from the butt and choose the corresponding rear, centre or front reference. Recheck the datum when either end of the measurement changes."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "American Tackle: TiForged double-foot spinning kit spacing, with rear-grip lengths (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "How to Measure Reel Seat Position on a Rod | K-Labs Studio",
      "metaDescription": "Measuring reel seat position: butt to a named seat edge, typical lengths by rod length as starting points, and how a different butt cap changes the figure.",
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-plan-a-split-grip-layout",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Planning a split-grip rod handle",
      "seoTitle": "Split Grip Rod Handle Layout: How to Plan It | K-Labs Studio",
      "summary": "A split grip replaces a full rear grip with a short butt grip and an exposed section. Fix the seat and hand positions, then add up the lengths to find the gap.",
      "metaDescription": "Planning a split-grip handle: why builders choose one, a dimensioned length sum for the exposed gap, typical rear-grip lengths as starting points, dry fitting.",
      "aliases": [
        "How do I plan a split grip layout?",
        "split grip rod handle",
        "split grip dimensions",
        "split grip vs full grip",
        "split grip length"
      ],
      "tags": [
        "handles",
        "grips",
        "layout"
      ],
      "source": "American Tackle: TiForged double-foot spinning kit spacing, with rear-grip lengths (PDF) (https://www.americantackle.us/_files/ugd/8bdd64_871a674de70a463c885ee58f01551c87.pdf) | Fuji: metal parts, winding checks and seat rings (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_metalparts.pdf) | Flex Coat: cork ring clamp instructions (PDF) (https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-is-a-winding-check",
        "how-do-i-measure-reel-seat-position",
        "how-do-i-check-rod-balance-before-bonding-grips",
        "should-i-use-an-exposed-blank-reel-seat"
      ],
      "sections": [
        {
          "heading": "Why a split grip",
          "blocks": [
            {
              "type": "p",
              "text": "A split grip has a rear grip behind the seat, a bare section of blank, and a short butt grip at the end. Builders choose it to save weight, for its look, and because the forearm only needs support at the butt. The total handle length is unchanged; only the material along it is."
            }
          ]
        },
        {
          "heading": "Typical starting lengths",
          "blocks": [
            {
              "type": "p",
              "text": "American Tackle’s spacing charts assume a rear grip length, measured from the butt to the rear edge of the reel seat, for each rod length. They are useful starting points, not rules."
            },
            {
              "type": "table",
              "caption": "Rear-grip lengths assumed in American Tackle’s spinning charts",
              "columns": [
                "Rod length",
                "Rear grip (butt to seat)"
              ],
              "rows": [
                [
                  "6 ft 6 in",
                  "8 in (203 mm)"
                ],
                [
                  "7 ft 0 in",
                  "10 in (254 mm)"
                ],
                [
                  "7 ft 6 in",
                  "11 in (279 mm)"
                ],
                [
                  "8 ft 0 in",
                  "12 in (305 mm)"
                ],
                [
                  "9 ft 0 in",
                  "14 in (356 mm)"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Adding up the gap",
          "blocks": [
            {
              "type": "p",
              "text": "Lay the parts out from the butt and add their lengths. Whatever is left between the rear grip and the butt grip is the exposed gap."
            },
            {
              "type": "table",
              "caption": "A worked length sum for a 254 mm butt-to-seat dimension, illustrative",
              "columns": [
                "Part",
                "Length (mm)"
              ],
              "rows": [
                [
                  "Butt cap, exposed beyond the grip",
                  "15"
                ],
                [
                  "Butt grip",
                  "60"
                ],
                [
                  "Exposed gap",
                  "84"
                ],
                [
                  "Winding checks either side of the gap, 5 mm each",
                  "10"
                ],
                [
                  "Rear grip, behind the seat",
                  "85"
                ],
                [
                  "Total, butt to rear of seat",
                  "254"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Count only the length each fitting adds. If a cap is 25 mm long but 10 mm of it slides over the grip, it adds 15 mm; deduct any overlap the same way for checks and rings."
            },
            {
              "type": "list",
              "items": [
                "If the gap is too short to look deliberate, shorten one of the grips.",
                "If the butt grip does not reach the forearm comfortably, the butt-to-seat dimension is too short, not the gap too long.",
                "The checks at each end of the gap sit at different points on the taper and need different sizes."
              ]
            }
          ]
        },
        {
          "heading": "Dry fit in order",
          "blocks": [
            {
              "type": "p",
              "text": "Mock up the whole handle with the reel fitted, check the hand positions, then record every part and its order. The checks are sized as in what a winding check does on a fishing rod; balance is checked as in checking rod balance during a handle dry fit, and the seat position measured as in how to measure reel seat position."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 6 of the complete guide: assemble and seal the handle."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "American Tackle: TiForged double-foot spinning kit spacing, with rear-grip lengths (PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: metal parts, winding checks and seat rings (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Flex Coat: cork ring clamp instructions (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The length sum uses illustrative figures."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-does-the-number-of-blank-sections-affect-a-rod",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing between one-piece and multi-piece rods",
      "seoTitle": "One-Piece vs Multi-Piece Rods: What Changes | K-Labs Studio",
      "summary": "Modern joins let multi-piece rods fish close to one-piece rods. Each join adds a little weight and stiffness, needs care, and eases travel.",
      "metaDescription": "One-piece vs two- and three-piece rods: what a join changes, how makers such as CTS build and fit them, packed lengths, care, and how to choose for travel.",
      "aliases": [
        "How does the number of blank sections affect a rod?",
        "one piece vs two piece rod",
        "multi piece rod performance",
        "travel rod sections",
        "is a 2 piece rod as good as 1 piece"
      ],
      "tags": [
        "blanks",
        "ferrules",
        "travel"
      ],
      "source": "CTS: blank technology, internal ferrules and helix core (https://ctsfishing.com/technology/) | CTS: Sensor Fit joins, fit gap and care (https://ctsfishing.com/sensor-fit/) | CTS: Air blank series, models, lengths and pieces (https://ctsfishing.com/product/cts-air/) | ONE&ONE: pack rod product care (https://www.oneandonefishing.com/pages/pack-rod-product-care). Checked 27 Dec 2026.",
      "related": [
        "why-does-a-ferrule-joint-loosen-during-fishing",
        "how-should-i-store-multi-piece-rods",
        "how-do-i-approach-guide-spacing-for-a-multi-piece-surf-rod",
        "how-should-i-choose-a-blank-length"
      ],
      "sections": [
        {
          "heading": "What a join changes",
          "blocks": [
            {
              "type": "table",
              "caption": "Effects of a join",
              "columns": [
                "Factor",
                "What changes"
              ],
              "rows": [
                [
                  "Weight",
                  "Overlapping walls or an internal ferrule add a little material at each join"
                ],
                [
                  "Bend",
                  "The join is stiffer than the blank either side; a well-made join keeps that short"
                ],
                [
                  "Care",
                  "Joins must be kept clean, fitted firmly and checked during use"
                ],
                [
                  "Travel",
                  "Packed length drops to about half or a third of the rod length"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Makers work to reduce the first two. CTS places an internal high-strength ferrule at each join for crush and split resistance, and says the builder does not need a ferrule wrap there. Its CNC-shaped Sensor Fit joins, it says, give a lower step and a shorter join, which improves the flex through the join area."
            }
          ]
        },
        {
          "heading": "Matched options from one maker",
          "blocks": [
            {
              "type": "p",
              "text": "Some blanks are offered in the same model with different numbers of pieces, which makes the choice easy to compare. CTS lists its Air series in one, two and three pieces, and its A06 model, rated 10–30 g, at 7 ft 0 in. Its pages list length and pieces as separate options, so check with CTS which piece counts exist for the exact model and length."
            },
            {
              "type": "table",
              "caption": "A 7 ft 0 in rod in one, two and three pieces, approximate longest section assuming equal sections",
              "columns": [
                "Pieces",
                "Longest section"
              ],
              "rows": [
                [
                  "1",
                  "About 2.13 m"
                ],
                [
                  "2",
                  "About 1.07 m, plus the join overlap"
                ],
                [
                  "3",
                  "About 0.71 m, plus the join overlaps"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Choosing",
          "blocks": [
            {
              "type": "list",
              "items": [
                "One piece: a rod that stays rigged in a boat or a car rack, and the cleanest bend.",
                "Two pieces: the usual choice where the rod must fit a car or a tube for flights. Many blanks have unequal sections, so measure the longest one before choosing a tube.",
                "Three or more: travel and walking in; join care matters more."
              ]
            },
            {
              "type": "p",
              "text": "Joins that work loose are covered in why a ferrule joint loosens during fishing, storage in how to store multi-piece rods, and spacing across a join in guide spacing for a multi-piece surf rod."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CTS: blank technology, internal ferrules and helix core"
            },
            {
              "type": "p",
              "text": "CTS: Sensor Fit joins, fit gap and care"
            },
            {
              "type": "p",
              "text": "CTS: Air blank series, models, lengths and pieces"
            },
            {
              "type": "p",
              "text": "ONE&ONE: pack rod product care"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-choose-a-blank-length",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing a rod blank length for the fishing job",
      "summary": "Choose length around how the angler fishes and transports the rod, then compare models of that length by their application and ratings.",
      "aliases": [
        "How should I choose a blank length?",
        "choose a blank length",
        "How to choose a blank length"
      ],
      "tags": [
        "blanks",
        "rod",
        "design"
      ],
      "source": "St. Croix Rod, Choosing the Best Bass Rods – Part One (https://stcroixrods.com/blogs/news/choosing-the-best-bass-rods-part-one) | North Fork Composites, Freshwater Rod Blanks (https://northforkcomposites.com/freshwater-rod-blanks/) | Flex Coat, Cork Ring Clamp and handle assembly instructions (https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf) | K-Labs, Studio Build Details and Guide Setup (K-Labs Studio: index.html:719,987; js/ui.js:17105) | K-Labs softbait rod length guide (https://klabs.co.nz/softbait-rod-length-nz/) | CTS: Air blank series, models, lengths and pieces (https://ctsfishing.com/product/cts-air/) | CTS: BayCaster spin blanks (https://ctsfishing.com/product/cts-baycaster-spin-blank/) | CTS: S7 surf blanks, equal and unequal section splits (https://ctsfishing.com/product/cts-s7-surf/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-choose-a-rod-blank-for-a-particular-lure",
        "how-should-i-measure-guide-positions"
      ],
      "sections": [
        {
          "heading": "Define the working space",
          "blocks": [
            {
              "type": "p",
              "text": "Ask where the rod will be used and how much room the angler has to move it. For example, a small boat and an open bank are different places to swing a rod and bring a fish alongside. Use a familiar rod as a reference for both overall reach and handle length."
            }
          ]
        },
        {
          "heading": "Typical lengths as starting points",
          "blocks": [
            {
              "type": "p",
              "text": "The lengths a maker offers in a series show where its designers think each kind of rod works. From CTS’s current range, as examples:"
            },
            {
              "type": "table",
              "caption": "Lengths offered in three CTS series",
              "columns": [
                "Use",
                "CTS series",
                "Lengths offered"
              ],
              "rows": [
                [
                  "Light softbait and lure fishing",
                  "Air",
                  "6 ft 6 in to 8 ft 0 in"
                ],
                [
                  "Heavier spinning from the shore or a bay",
                  "BayCaster",
                  "9 ft 0 in to 10 ft 0 in"
                ],
                [
                  "Surf casting",
                  "S7 surf",
                  "12 ft 0 in and 13 ft 0 in"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "These are the lengths available, not recommendations for any one angler. A kayak angler often wants the shorter end of a range, and a shore angler the longer end; the kayak and bank checks below decide it."
            }
          ]
        },
        {
          "heading": "Read across the model table",
          "blocks": [
            {
              "type": "p",
              "text": "Shortlist by intended use and length, then compare lure range, action and power on the same model row. North Fork Composites lists those fields separately. When transport matters, add the piece count and longest section to the shortlist."
            }
          ]
        },
        {
          "heading": "Transfer the right dimension",
          "blocks": [
            {
              "type": "p",
              "text": "Write down both overall rod length and butt-to-seat length. If you change to a longer blank, check where you want the extra length to fall in the finished layout before copying the handle dimensions."
            }
          ]
        },
        {
          "heading": "Compare reach with working clearance",
          "blocks": [
            {
              "type": "p",
              "text": "Mock up a shorter and a longer handle-and-blank combination with the intended reel. For a seated kayak angler, check the casting stroke and whether the tip clears the bow when moving the line across it. For a shore angler, check whether extra reach helps keep line clear of near-bank obstacles. Record both reach and available swing room in the brief."
            },
            {
              "type": "p",
              "text": "Use the K-Labs softbait rod length guide for the fishing context, then compare the actual blank models and their working action."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CTS: Air blank series, models, lengths and pieces"
            },
            {
              "type": "p",
              "text": "CTS: BayCaster spin blanks"
            },
            {
              "type": "p",
              "text": "CTS: S7 surf blanks, equal and unequal section splits"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "Choosing a Rod Blank Length for NZ Fishing | K-Labs Studio",
      "metaDescription": "How to choose a rod blank length: the working space, typical lengths CTS offers for softbait, bay and surf blanks, kayak and bank checks, and the handle.",
      "published": "2026-11-28"
    },
    {
      "id": "how-should-i-measure-a-tapered-grip",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Measuring a tapered fishing rod grip",
      "seoTitle": "How to Measure a Tapered Rod Grip | K-Labs Studio",
      "summary": "Measure the length, then the outside diameter at both ends and at any swell, each from a named end. A simple cone needs two diameters; a swell needs sections.",
      "metaDescription": "Measuring a tapered rod grip: which points to measure, keeping bore and outside apart, calliper technique, and entering the figures in the grip wrap calculator.",
      "aliases": [
        "How should I measure a tapered grip?",
        "measure tapered grip",
        "grip diameter measurement",
        "measure rod handle",
        "tapered grip dimensions"
      ],
      "tags": [
        "handles",
        "grips",
        "measuring",
        "measure rod handle"
      ],
      "source": "Mitutoyo: check points for measuring instruments (PDF) (https://www.mitutoyo.com/Images/E12024_Check_Points_for_Measuring_Instruments.pdf). Checked 27 Dec 2026. K-Labs Studio grip wrap calculator.",
      "related": [
        "how-do-i-use-a-grip-wrap-calculator",
        "how-do-i-measure-a-blank-s-diameter-accurately",
        "how-do-i-convert-circumference-to-diameter",
        "how-should-i-record-measurements-in-millimetres-and-inches"
      ],
      "sections": [
        {
          "heading": "Where to measure",
          "blocks": [
            {
              "type": "table",
              "caption": "Measurement points on a tapered grip",
              "columns": [
                "Point",
                "Measure",
                "Why"
              ],
              "rows": [
                [
                  "Length",
                  "End face to end face, along the axis",
                  "Sets the wrap length and handle layout"
                ],
                [
                  "Butt end",
                  "Outside diameter, 2–3 mm in from the face",
                  "Avoids a chamfer or worn edge"
                ],
                [
                  "Tip end",
                  "Outside diameter, 2–3 mm in from the face",
                  "As above"
                ],
                [
                  "Swell or shoulder",
                  "Outside diameter, and its distance from the butt end",
                  "A swell is not on the straight line between the ends"
                ],
                [
                  "Bore",
                  "Inside diameter at each end, separately",
                  "Fit on the blank, not shape"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Measure each diameter twice at right angles and average them, because cork and EVA are rarely perfectly round. The average estimates the circumference for a wrap; for a rigid fit, such as a check over the grip end, use the larger reading. A reading 2–3 mm in from a face differs slightly from the face itself on a taper: on a grip that changes 6 mm in diameter over 250 mm, 3 mm in moves it by about 0.07 mm, so note where you measured. Mitutoyo’s guidance on callipers applies: jaws square to the work, light and even pressure, and the reading taken without rocking the jaws. EVA compresses easily, so use the lightest pressure that gives a steady reading."
            }
          ]
        },
        {
          "heading": "Into the grip wrap calculator",
          "blocks": [
            {
              "type": "p",
              "text": "The K-Labs grip wrap calculator treats a tapered grip as a straight cone: a start diameter, an end diameter and a grip length. For a simple taper, enter the two end diameters and the length. For a grip with a swell, the cone does not fit; split it into two sections, butt end to swell and swell to tip end, and calculate each."
            },
            {
              "type": "list",
              "items": [
                "Start diameter: the end where the wrap begins.",
                "End diameter: the other end.",
                "Grip length: the length to be wrapped."
              ]
            },
            {
              "type": "p",
              "text": "Using the calculator is explained in how to use a grip wrap calculator, converting a tape measurement in converting circumference to diameter, and units in recording measurements in millimetres and inches."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Mitutoyo: check points for measuring instruments (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "should-i-use-an-exposed-blank-reel-seat",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing an exposed-blank reel seat",
      "seoTitle": "Exposed Blank (Skeleton) Reel Seats: Pros and Cons | K-Labs Studio",
      "summary": "Exposed-blank seats let fingers touch the blank and save weight, but the separate parts must be spaced to the reel foot. They suit light spinning and lure rods.",
      "metaDescription": "Exposed-blank and skeleton reel seats vs full seats: feel, weight and fit, Fuji SKSS and SKTS details, and the spacing the reel foot sets before bonding.",
      "aliases": [
        "Should I use an exposed-blank reel seat?",
        "skeleton reel seat",
        "exposed blank reel seat",
        "split reel seat",
        "Fuji SKSS"
      ],
      "tags": [
        "reel-seats",
        "handles",
        "spinning"
      ],
      "source": "Fuji: SKSS and SKTS skeleton reel seats (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_SKSS_SKTS.pdf) | Fuji: DPS spinning pipe seat specifications (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-choose-the-correct-reel-seat-size",
        "how-do-i-plan-a-split-grip-layout",
        "what-are-reel-seat-arbors-and-why-are-they-used",
        "why-does-my-reel-loosen-in-the-seat"
      ],
      "sections": [
        {
          "heading": "What is different",
          "blocks": [
            {
              "type": "p",
              "text": "A full pipe seat is one body, with the blank hidden inside it. An exposed-blank seat leaves the blank bare where the fingers hold it, either through a window or, as with Fuji’s SKSS and SKTS skeleton seats, as separate front and rear parts bonded to the blank with a gap between."
            },
            {
              "type": "table",
              "caption": "Exposed-blank and full seats compared",
              "columns": [
                "",
                "Exposed-blank seat",
                "Full pipe seat"
              ],
              "rows": [
                [
                  "Feel",
                  "Fingers touch the blank; Fuji describes its skeleton seats as designed for grip feel",
                  "Fingers on the seat body"
                ],
                [
                  "Weight",
                  "Light; Fuji lists 6.6 g and 7.5 g for the two SKSS sizes",
                  "Heavier, one piece"
                ],
                [
                  "Fit",
                  "The gap between the parts is set by the reel foot and must be right before bonding",
                  "Set by the seat"
                ],
                [
                  "Suits",
                  "Fuji lists the SKSS for small and medium spinning reels on lure and light boat rods",
                  "Any reel class, including heavy outfits"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Spacing the parts",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji gives a guide dimension of 34 mm between the skeleton seat’s trigger hood body and its screw body, and supplies a ruler on the package for it. It warns that the right dimension varies with the reel foot, so the actual reel must be fitted and checked before bonding. Fuji’s package also includes a cut-out reel-foot card that helps line up the guides afterwards."
            },
            {
              "type": "steps",
              "items": [
                "Dry-fit both parts on the blank with the reel locked in.",
                "Adjust the gap until the reel foot is held firmly, and mark both parts.",
                "Check the hand position and the grips either side in the same dry fit.",
                "Bond one part, check the spacing again with the reel, then bond the other."
              ]
            }
          ]
        },
        {
          "heading": "Choosing",
          "blocks": [
            {
              "type": "p",
              "text": "Choose an exposed seat for a light rod where blank contact and low weight matter and the reel is known. Choose a full seat for heavy reels, for rods where the reel may change, or where the handle will take knocks. Sizing is covered in choosing the correct reel seat size, the grips around it in planning a split-grip rod handle, and reel movement in why a reel loosens in its seat."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: SKSS and SKTS skeleton reel seats (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: DPS spinning pipe seat specifications (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-are-reel-seat-arbors-and-why-are-they-used",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What reel-seat arbors do in a rod handle",
      "seoTitle": "Reel Seat Arbors: Types and When to Use Them | K-Labs Studio",
      "summary": "An arbor fills the space between a seat’s bore and the blank, keeping the seat centred with a defined glue gap. Tape and drilled arbors are common.",
      "metaDescription": "What reel seat arbors are, the main types (tape bands, preformed and drilled arbors), when each suits, how they are fitted and sealed, and links to the method.",
      "aliases": [
        "What are reel seat arbors and why are they used?",
        "reel seat arbor",
        "masking tape arbor",
        "how to fit a reel seat arbor",
        "reel seat bushing"
      ],
      "tags": [
        "reel-seats",
        "handles",
        "assembly"
      ],
      "source": "Flex Coat: custom fitting reel seat arbors (https://flexcoat.com/blogs/rod-building-resources/custom-fitting-reel-seat-arbors) | Fuji: DPS spinning pipe seat specifications (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf). Checked 27 Dec 2026. K-Labs complete guide, ch. 5.",
      "related": [
        "how-do-i-choose-the-correct-reel-seat-size",
        "how-do-i-prevent-a-reel-seat-from-rotating",
        "how-do-i-prepare-a-blank-before-bonding-a-grip",
        "keeping-glue-where-it-belongs-on-a-rod-handle"
      ],
      "sections": [
        {
          "heading": "Why an arbor",
          "blocks": [
            {
              "type": "p",
              "text": "A reel seat’s bore is usually larger than the blank at the seat. The arbor fills that space so the seat sits centred, straight and supported along its length, with a controlled gap for the structural epoxy that actually holds it. A seat glued over a large, unsupported gap can sit off-centre and leave voids."
            }
          ]
        },
        {
          "heading": "Types and when each suits",
          "blocks": [
            {
              "type": "table",
              "caption": "Reel seat arbor types",
              "columns": [
                "Type",
                "Suits",
                "Watch for"
              ],
              "rows": [
                [
                  "Masking tape bands",
                  "Small gaps and one-off builds; easy to adjust a layer at a time",
                  "Tape is not waterproof; both seat ends must be sealed with epoxy"
                ],
                [
                  "Preformed arbor drilled to the blank",
                  "Larger gaps; Flex Coat drills its arbors with a pilot bit to just under the blank size, then reams to the taper",
                  "The bore must follow the taper, not a straight cylinder"
                ],
                [
                  "Arbor made for the seat model",
                  "Seats sold with or for a specific arbor",
                  "Follow the seat maker’s fit"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Fitting and sealing",
          "blocks": [
            {
              "type": "p",
              "text": "Whatever the type, the seat must slide on without rocking and both ends must be sealed all round so water cannot creep in. With tape bands, the epoxy must also reach the blank and the seat bore in the gaps between the bands. A full-length arbor has no gaps: the epoxy bonds the arbor to the blank along its bore and the seat to the arbor’s outside, so coat both surfaces fully. The complete guide’s reel seat chapter gives the full method, with tape band widths and spacing."
            },
            {
              "type": "caution",
              "text": "Masking tape absorbs water at exposed edges. Seal both ends of the seat with a continuous ring of epoxy, and check it all round before a grip or check hides it."
            },
            {
              "type": "p",
              "text": "Choosing the seat is covered in choosing the correct reel seat size, stopping a seat turning in preventing a reel seat from rotating, and glue control in keeping glue where it belongs on a rod handle."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Flex Coat: custom fitting reel seat arbors"
            },
            {
              "type": "p",
              "text": "Fuji: DPS spinning pipe seat specifications (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-does-a-rod-s-casting-weight-rating-tell-me",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Reading a rod’s casting-weight rating",
      "seoTitle": "Rod Casting Weight Rating Explained (g and oz) | K-Labs Studio",
      "summary": "The lure-weight range is what the blank casts well: too light and it will not load, too heavy and it is sluggish or overstressed.",
      "metaDescription": "What a rod’s casting-weight or lure rating means, grams and ounces, a worked example from CTS Air blanks, and why a trolling rating differs from a casting one.",
      "aliases": [
        "What does a rod’s casting weight rating tell me?",
        "casting weight rating",
        "lure weight rating",
        "rod cw rating",
        "grams to ounces lure weight"
      ],
      "tags": [
        "blanks",
        "casting",
        "ratings"
      ],
      "source": "Lamiglas: line rating, power and lure rating explained (https://www.lamiglas.com/pages/rod-education) | CTS: Air blank series, model and lure-weight options (https://ctsfishing.com/product/cts-air/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-decide-whether-a-blank-suits-braid",
        "how-do-i-check-casting-performance-after-a-build",
        "what-is-the-difference-between-graphite-and-fibreglass-blanks",
        "how-many-running-guides-should-i-use"
      ],
      "sections": [
        {
          "heading": "What the range means",
          "blocks": [
            {
              "type": "p",
              "text": "Lamiglas describes the lure rating as the weight that loads the rod properly on the cast. Too light a lure does not load the blank and the cast is short; too heavy loads it too much and the cast is sluggish. Lamiglas also warns that overloading a rod on the cast can break it. The rating is about casting; it says nothing about the size of fish the rod can land."
            }
          ]
        },
        {
          "heading": "A worked example",
          "blocks": [
            {
              "type": "p",
              "text": "CTS names the models in its Air series by lure weight, and gives both units:"
            },
            {
              "type": "table",
              "caption": "CTS Air models and lure-weight ranges, as listed by CTS",
              "columns": [
                "Model",
                "Grams",
                "Ounces"
              ],
              "rows": [
                [
                  "A02",
                  "3–10 g",
                  "1/8–3/8 oz"
                ],
                [
                  "A04",
                  "6–15 g",
                  "3/16–1/2 oz"
                ],
                [
                  "A06",
                  "10–30 g",
                  "3/8–1 oz"
                ],
                [
                  "A08",
                  "20–50 g",
                  "3/4–1 3/4 oz"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "The ounce ranges are CTS’s own rounded listing, not exact conversions: 10–30 g is 0.35–1.06 oz. To convert, 1 oz is about 28.35 g. So a softbait rig of a 3/8 oz jig head (about 10.6 g) and a soft plastic of a few grams, around 14 g in all, sits near the top of the A04 range and comfortably inside the A06 range. Weigh the whole rig, not only the jig head, and compare the total with the range."
            }
          ]
        },
        {
          "heading": "Ratings that are not about casting",
          "blocks": [
            {
              "type": "p",
              "text": "A trolling rating means something else. Lamiglas notes that trolling rods are often used with more than their lure rating, because the weight is let down rather than cast, and that a soft trolling rod rated 1–8 oz may cast poorly. If a blank lists a rating for a use other than casting, ask the maker how it applies before using it as a casting range."
            }
          ]
        },
        {
          "heading": "Other ratings",
          "blocks": [
            {
              "type": "p",
              "text": "Line rating is a separate figure, explained in checking whether a rod blank suits braid. Guide count and layout affect how well the rod casts within its range; see how many running guides a rod needs and how to check casting performance after a build."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Lamiglas: line rating, power and lure rating explained"
            },
            {
              "type": "p",
              "text": "CTS: Air blank series, model and lure-weight options"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. CTS models are an example, not an endorsement."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-a-winding-check",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What a winding check does on a fishing rod",
      "seoTitle": "What Is a Winding Check? Types and Sizing | K-Labs Studio",
      "summary": "A winding check is the small ring that finishes the front of a grip where it meets the blank. Size it by its bore at the exact point it will sit.",
      "metaDescription": "What a winding check is, the types (metal, rubber, screw-fitting), how Fuji sizes them by bore in millimetres, and how to measure the blank for one.",
      "aliases": [
        "What is a winding check?",
        "winding check sizes",
        "rod winding check",
        "how to size a winding check",
        "hook keeper and winding check"
      ],
      "tags": [
        "handles",
        "components",
        "fittings"
      ],
      "source": "Fuji: metal parts, winding checks and seat rings (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_metalparts.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-are-checks-and-trim-rings-used-for",
        "how-do-i-measure-a-blank-s-diameter-accurately",
        "how-do-i-plan-a-split-grip-layout",
        "keeping-glue-where-it-belongs-on-a-rod-handle"
      ],
      "sections": [
        {
          "heading": "What it does",
          "blocks": [
            {
              "type": "p",
              "text": "A winding check is the ring at the front of a foregrip, or at either end of an exposed section of a split grip, where the grip meets the bare blank. It covers the end of the grip, hides the glue line and gives a neat, durable edge against which the next wrap or the blank begins. It is not a structural part: the grip is held by the adhesive under it."
            }
          ]
        },
        {
          "heading": "Types",
          "blocks": [
            {
              "type": "table",
              "caption": "Common winding check types",
              "columns": [
                "Type",
                "Where it is used"
              ],
              "rows": [
                [
                  "Metal check (aluminium or titanium)",
                  "Front of cork or EVA grips; Fuji sells them anodised in colours and in titanium"
                ],
                [
                  "Screw-fitting check",
                  "Fuji makes a separate type for screw-on foregrips, with two bores and a stepped profile"
                ],
                [
                  "Rubber or plastic check",
                  "Widely sold; flexes over small diameter differences"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Seat-front rings and trim rings do a similar job against a reel seat; they are covered in where checks and trim rings fit on a rod handle."
            }
          ]
        },
        {
          "heading": "Sizing",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji sizes its checks for fixed foregrips by bore, from 5 to 15 mm, mostly in half-millimetre steps; a size 8 check, for example, has an 8.0 mm bore. To choose one:"
            },
            {
              "type": "steps",
              "items": [
                "Dry-fit the grip and mark where its front face will sit on the blank.",
                "Measure the blank at that mark, square to the axis; measuring a blank diameter accurately explains how.",
                "Choose the check whose bore is the nearest size that slides along the taper and stops at the mark. A check that is too large will slide past the grip face; a size too small will not reach it. Stopping on the taper is not the whole fit: at its final position the check should sit square against the grip face without rocking.",
                "Check the outside diameter against the grip end, so the check covers the face without a step."
              ]
            },
            {
              "type": "p",
              "text": "Measuring a blank diameter accurately covers the measuring technique. On a split grip, the front and rear checks sit at different points on the taper and usually need different sizes; see planning a split-grip rod handle. Keeping glue off the check and grip is covered in keeping glue where it belongs on a rod handle."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: metal parts, winding checks and seat rings (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-the-difference-between-graphite-and-fibreglass-blanks",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Graphite and fibreglass rod blanks compared",
      "seoTitle": "Graphite vs Fibreglass Rod Blanks: Differences | K-Labs Studio",
      "summary": "Carbon (graphite) is stiffer for its weight, so blanks are lighter, thinner and quicker to recover. Glass bends deeper and stretches further before failing.",
      "metaDescription": "Graphite (carbon) vs fibreglass rod blanks: stiffness, weight, diameter, recovery, durability and typical uses, with CTS’s published material figures.",
      "aliases": [
        "What is the difference between graphite and fibreglass blanks?",
        "graphite and fibreglass blanks",
        "carbon vs glass rod blank",
        "fibreglass vs graphite fishing rod",
        "S-glass rod blank"
      ],
      "tags": [
        "blanks",
        "materials",
        "design"
      ],
      "source": "CTS Fishing: materials and build systems | St. Croix: Legend Glass specifications | K-Labs, Glass vs carbon surf rods (https://klabs.co.nz/glass-vs-carbon-surf-rods-the-real-difference-isnt-what-most-people-think/) | K-Labs, Understanding blank action (https://klabs.co.nz/understanding-the-action-of-fishing-rod-blanks-why-it-matters/). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-choose-a-rod-blank-for-a-particular-lure",
        "comparing-solid-and-tubular-carbon-blanks",
        "what-is-the-difference-between-rod-power-and-action",
        "why-does-a-rod-bend-unevenly"
      ],
      "sections": [
        {
          "heading": "The difference in one line",
          "blocks": [
            {
              "type": "p",
              "text": "“Graphite” is the catalogue name for carbon fibre. Two material properties explain most of what anglers notice: carbon fibre is far stiffer than glass fibre for the same mass, and glass fibre can stretch much further before it breaks."
            }
          ]
        },
        {
          "heading": "What CTS publishes",
          "blocks": [
            {
              "type": "p",
              "text": "CTS, a New Zealand blank maker, publishes figures for its own materials. Its carbon systems are rated by modulus, a measure of stiffness: HM at 57 msi, IM at 44 msi and HS at 33 msi. CTS says lower-modulus HS stretches 25 % further before failure than IM, and 55 % further than HM, which is why it uses HS for heavy loads where weight matters less."
            },
            {
              "type": "p",
              "text": "Its CrystalGlass is a unidirectional S-glass. CTS gives its elongation to failure as 105 % more than its HS carbon, so it can stretch about twice as far before failing, and describes it as the best stiffness-to-weight of any glass system it knows. CTS’s own figures, in other words, put glass at the far end of the same trade-off it describes within its carbon range. These are fibre properties. How a finished blank bends and recovers also depends on its taper, wall and resin, as what rod blank recovery speed describes explains."
            }
          ]
        },
        {
          "heading": "Practical differences",
          "blocks": [
            {
              "type": "table",
              "caption": "Carbon and glass blanks of similar power, in general",
              "columns": [
                "Property",
                "Carbon (graphite)",
                "Fibreglass"
              ],
              "rows": [
                [
                  "Weight",
                  "Lighter",
                  "Heavier"
                ],
                [
                  "Diameter",
                  "Thinner",
                  "Thicker"
                ],
                [
                  "Bend and recovery",
                  "Recovers quickly; tends to faster actions",
                  "Bends deeper and recovers more slowly"
                ],
                [
                  "Stretch before failure",
                  "Less, especially at high modulus",
                  "More"
                ],
                [
                  "Feel",
                  "Crisp, transmits small knocks clearly",
                  "Softer, more cushioned"
                ],
                [
                  "Typical uses",
                  "Lures, softbaits, finesse, long casting",
                  "Crankbaits, bait fishing, heavy-load and small-stream fly rods"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "These are tendencies, not rules. Each blank’s taper, wall thickness and construction matter as much as its fibre. A fibre label alone does not set a blank’s action, power or weight: St. Croix’s Legend Glass range, for example, uses one S-glass across several powers and actions."
            }
          ]
        },
        {
          "heading": "Choosing between them",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Choose glass when you want a slow, forgiving bend: treble-hooked crankbaits that pull free from a stiff rod, or a rod that cushions light tippets.",
                "Choose carbon when weight, sensitivity or casting distance matter more.",
                "Compare actual models side by side, with the listed power, action, lure weight and blank weight.",
                "Within carbon, also check whether the blank is tubular, solid or has a solid tip; see solid and tubular carbon blanks compared."
              ]
            },
            {
              "type": "p",
              "text": "For surf rods specifically, K-Labs’ glass vs carbon surf rods article argues that glass often gives more consistent distance for overhead casters and bait fishing, while carbon rewards advanced casting styles. Construction is compared in solid and tubular carbon blanks compared. For choosing a blank for a particular lure, see that page; the terms are explained in power and action."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "CTS Fishing: materials and build systems"
            },
            {
              "type": "p",
              "text": "St. Croix: Legend Glass model specifications"
            },
            {
              "type": "p",
              "text": "K-Labs: glass vs carbon surf rods"
            },
            {
              "type": "p",
              "text": "K-Labs: understanding blank action"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. CTS figures are for CTS materials only. Products named are examples, not endorsements."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-measure-a-blank-s-diameter-accurately",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Measuring a fishing rod blank’s diameter",
      "summary": "Use the caliper’s outside jaws at the actual component station, and repeat any reading that changes with the jaws or measuring position.",
      "aliases": [
        "How do I measure a blank's diameter accurately?",
        "measure a blank's diameter accurately",
        "How to measure a blank's diameter accurately"
      ],
      "tags": [
        "workshop",
        "measurement",
        "calculators"
      ],
      "source": "North Fork Composites, Freshwater Rod Blanks (https://northforkcomposites.com/freshwater-rod-blanks/) | Mitutoyo, Check Points for Measuring Instruments (https://www.mitutoyo.com/Images/E12024_Check_Points_for_Measuring_Instruments.pdf)",
      "related": [
        "how-do-i-convert-circumference-to-diameter",
        "how-should-i-measure-guide-positions",
        "how-should-i-record-measurements-in-millimetres-and-inches"
      ],
      "sections": [
        {
          "heading": "Set the station first",
          "blocks": [
            {
              "type": "p",
              "text": "Mark where the seat, winding check or other part will sit. Measure the blank at that mark with the outside jaws. Write the position and units next to the diameter. A catalogue butt diameter gives a reference for the butt and does not describe every point along a taper."
            }
          ]
        },
        {
          "heading": "Get a repeatable reading",
          "blocks": [
            {
              "type": "p",
              "text": "Clean the measuring faces and check zero before starting. Keep the jaws square, use the area near the jaw root and apply steady contact force. If a reading changes, lift and reset the instrument at the same mark so you can check alignment before recording it."
            }
          ]
        },
        {
          "heading": "Recording an oval station",
          "blocks": [
            {
              "type": "p",
              "text": "Blanks are rarely perfectly round. Measure twice at each station, the second time at right angles to the first, and record both. For a rigid part, also turn the calliper slowly round the blank at the station and note the largest reading: two readings at 90° can miss it."
            },
            {
              "type": "table",
              "caption": "A two-axis record, illustrative",
              "columns": [
                "Station (from butt)",
                "Reading 1",
                "Reading 2, at 90°",
                "Use"
              ],
              "rows": [
                [
                  "Reel seat, rear",
                  "13.42 mm",
                  "13.18 mm",
                  "Larger figure for a rigid fit; average for tape bands"
                ],
                [
                  "Reel seat, front",
                  "12.96 mm",
                  "12.80 mm",
                  "As above"
                ],
                [
                  "Winding check",
                  "10.15 mm",
                  "10.02 mm",
                  "Larger figure: the check must pass over it"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "For a rigid part such as a check or seat, the larger reading decides whether it will pass. Then dry-fit the actual part at the mark."
            }
          ]
        },
        {
          "heading": "Preserve the measurement context",
          "blocks": [
            {
              "type": "p",
              "text": "If widths taken across different directions at the same station differ, record the orientation with each figure. For a rigid ring or seat, use the measurements to choose a candidate and dry fit the actual component at the mark."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 3 of the complete guide: inspect, measure and dry-fit in assembly order."
            }
          ]
        }
      ],
      "seoTitle": "How to Measure a Rod Blank’s Diameter Accurately | K-Labs Studio",
      "metaDescription": "How to measure a rod blank diameter with callipers: setting the station, repeatable readings, and recording two axes where the blank is slightly oval.",
      "published": "2026-11-28"
    },
    {
      "id": "can-a-rod-be-designed-for-more-than-one-reel",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Designing a rod for more than one reel",
      "seoTitle": "Can One Rod Suit Two Reels? Guide Layout Checks | K-Labs Studio",
      "summary": "Yes, within limits: lay the guides out for the main reel and check the other against five points. A different reel type needs a second rod.",
      "metaDescription": "Can one rod suit two reels? Build for the main reel, then check spool size and height, line exit, knot passage, seat fit and balance; when two rods are better.",
      "aliases": [
        "Can a rod be designed for more than one reel?",
        "one rod two reels",
        "rod for two reel sizes",
        "different reel on my rod",
        "swap reels guide layout"
      ],
      "tags": [
        "reels",
        "guides",
        "spinning"
      ],
      "source": "Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf). Checked 27 Dec 2026.",
      "related": [
        "how-does-reel-size-influence-spinning-guide-placement",
        "where-should-the-stripper-guide-sit-on-a-spinning-rod",
        "what-is-the-difference-between-spinning-and-casting-guide-trains",
        "what-is-static-guide-testing"
      ],
      "sections": [
        {
          "heading": "The short answer",
          "blocks": [
            {
              "type": "p",
              "text": "A rod can work well with more than one reel of the same type, but it can only be laid out for one. The default is the reel the angler will fish most: set the first guides for it, and check the alternative before the guides are wrapped. Laying out for a much larger alternative instead is a deliberate compromise, because the main reel then sits with a first guide placed for another spool; agree that with the angler and record it. The trade-off is explained in how reel size affects spinning guide placement."
            }
          ]
        },
        {
          "heading": "Five checks for the second reel",
          "blocks": [
            {
              "type": "table",
              "caption": "Checking a second reel on the same rod",
              "columns": [
                "Check",
                "How",
                "Warning sign"
              ],
              "rows": [
                [
                  "Spool size and height",
                  "Measure the spool lip diameter and its height above the blank, in the seat",
                  "Much higher or wider than the primary reel"
                ],
                [
                  "Line exit",
                  "By hand: pull line off and watch it into the first guides. In flight: gentle casts on the finished, cured rod",
                  "Line rubbing the first ring by hand; coils hitting the blank in casts"
                ],
                [
                  "Knot passage",
                  "Pull the leader knot used with that reel through every guide",
                  "The knot catching in a running guide or tip-top"
                ],
                [
                  "Seat fit",
                  "Lock the reel foot in the seat",
                  "A loose or overhanging foot"
                ],
                [
                  "Balance",
                  "Hold the rod at the fishing grip with each reel",
                  "A tip-heavy or butt-heavy feel the angler dislikes"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Do the hand line-exit and knot checks with each reel fitted in turn, alongside the static check. A static check cannot show coils in flight: judge that only in casts once the rod is finished and fully cured."
            },
            {
              "type": "caution",
              "text": "Hold the butt in a padded fixture, bend the blank with a separate loading line under a slow, controlled pull, never by lifting a weight with the tip, and keep within the blank’s limits. Wear eye protection, keep people clear, and stop if you hear cracking or the bend kinks."
            }
          ]
        },
        {
          "heading": "When two rods are better",
          "blocks": [
            {
              "type": "list",
              "items": [
                "The reels are different types: a spinning reel and a level-wind need guides on opposite sides of the blank.",
                "The spools differ so much that a first guide set for one is badly placed for the other.",
                "The lines differ widely, for example light braid on one and heavy mono on the other, so no running guide size suits both knots."
              ]
            },
            {
              "type": "p",
              "text": "Record both reels’ measurements on the build sheet, so the compromise is visible later. For the first guide itself, see where the stripper guide should sit on a spinning rod."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-choose-guide-ring-material",
      "category": "components",
      "status": "verified",
      "published": "2026-11-28",
      "updated": "2026-12-27",
      "title": "Guide ring material: SiC, Torzite, aluminium oxide or zirconia",
      "seoTitle": "Guide Ring Material: SiC, Torzite or Alumina | K-Labs Studio",
      "summary": "Choose SiC or Fuji Torzite for braid and hard use. Torzite is thinner and lighter but dearer; alumina and zirconia are lower-cost rings, mostly used with mono.",
      "metaDescription": "SiC or Torzite for braid and hard use; Torzite is thinner and lighter but dearer. Where alumina and zirconia fit, and why ring size matters more.",
      "aliases": [
        "How do I choose guide ring material?",
        "choose guide ring material",
        "How to choose guide ring material",
        "SiC vs Torzite",
        "best guide rings for braid",
        "aluminium oxide vs SiC guides",
        "zirconia guide rings"
      ],
      "tags": [
        "components",
        "materials",
        "guides",
        "braid"
      ],
      "source": "Fuji Kogyo: SiC ring (https://www.fujitackle.com/fujitackle/onlyone/sic-ring/); TORZITE (https://www.fujitackle.com/fujitackle/onlyone/torzite/); Reference guide specifications 2023 (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf); Titanium KB sheet (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_KB_titanium.pdf) | Batson Enterprises: ALPS rod components (https://batsonenterprises.com/alps-rod-components-tools) | Kyocera: Vickers hardness (https://global.kyocera.com/prdct/fc/list/tokusei/koudo/index.html) and fracture toughness (https://global.kyocera.com/prdct/fc/material-property/property/fracture-toughness/index.html). Checked 27 Dec 2026.",
      "related": [
        "should-i-use-titanium-guide-frames",
        "how-do-i-select-guides-for-braid-and-leader-knots",
        "what-does-guide-size-numbering-mean",
        "can-i-replace-a-damaged-guide-ring",
        "why-do-guides-crack-or-lose-inserts"
      ],
      "sections": [
        {
          "heading": "Which ring for which rod",
          "blocks": [
            {
              "type": "p",
              "text": "Ring material is a trade between wear resistance, weight and cost. Fuji calls SiC essential for braid because it resists wear, weight counts most on the small guides furthest from your hand, and the price gap between ring types is wide enough to spend selectively. Choose the ring after the guide’s size and frame, never instead of them."
            },
            {
              "type": "table",
              "caption": "Starting points by use. Confirm the ring options offered for the exact guide model.",
              "columns": [
                "Use",
                "Ring material",
                "Why"
              ],
              "rows": [
                [
                  "Braid (PE) main line: softbait, jig and lure spinning",
                  "SiC or Torzite",
                  "Fuji says SiC is essential for PE because it resists wear"
                ],
                [
                  "Light finesse rods; small guides near the tip",
                  "Torzite, ideally on titanium frames",
                  "Thinner, lighter ring with a larger bore for its size"
                ],
                [
                  "Heavy surf and boat rods",
                  "SiC",
                  "Highest hardness and heat conduction in Fuji’s range"
                ],
                [
                  "Mono or fluorocarbon, budget build",
                  "Aluminium oxide or zirconia",
                  "Lower cost; check the guide maker’s guidance before using them with braid"
                ]
              ]
            },
            {
              "type": "p",
              "text": "A ring material does not fix a layout that chokes the line too early or a ring too small for the knot. For heavy trolling, the usual answer is a different guide type rather than a different ring: Batson’s ALPS range, for example, includes heavy roller guides with ball bearings."
            }
          ]
        },
        {
          "heading": "SiC: the hard-wearing default",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji describes silicon carbide as about 12 times the hardness of stainless steel and second only to diamond, with 5.7 times the heat conductivity of its improved hard ring. It also gives SiC as one third the weight of stainless steel and reports more than 20 times the line life in its own testing. Fuji says SiC is essential with PE line because it is hard to wear down."
            },
            {
              "type": "p",
              "text": "These are Fuji’s comparisons against its own reference materials, not independent tests. They still explain why SiC is the usual recommendation for braid."
            }
          ]
        },
        {
          "heading": "Torzite: thinner, lighter and dearer",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji introduced Torzite in 2013. It ranks Torzite second only to SiC in hardness and heat conduction, and makes the ring thinner than its SiC ring. Fuji gives the bore as about 15% larger than a J-type SiC ring. An R-type Torzite ring alone is about 40% lighter than a J-type SiC ring, and a complete titanium-framed R-type guide is about 10% lighter. Fuji also claims one fifth of SiC’s line friction and four times its line durability in its own tests."
            },
            {
              "type": "p",
              "text": "It costs more. On Fuji’s titanium KB guide sheet, the size 6 guide lists at ¥900 with a Torzite ring and ¥700 with SiC (Japanese suggested retail). The saving in weight matters most where the guide is furthest from your hand, so Torzite on the running guides and tip-top gives most of the benefit for the least money. Pair it with titanium guide frames if tip weight is the reason you are paying for it."
            }
          ]
        },
        {
          "heading": "Aluminium oxide and zirconia",
          "blocks": [
            {
              "type": "p",
              "text": "These are the common alternatives to SiC and Torzite. Fuji’s own alternative is its “O” ring, fitted to some stainless-frame guides, which it describes as an improved alumina ring made lighter and with better line sliding. Batson’s ALPS range, for example, offers aluminium oxide rings (dark grey) and zirconia rings (gloss black, and PVD-coloured versions such as Ti Blue, Ti Chrome, Ti Gold and Chameleon). The colour is a finish. It tells you nothing about hardness."
            },
            {
              "type": "p",
              "text": "Kyocera publishes hardness and fracture-toughness data for its industrial grades of these ceramics. They show the general trade: silicon carbide is the hardest of the three, and zirconia the toughest, so it resists cracking better. Those are bulk figures for industrial grades, not any guide ring, and they cannot tell you how a finished ring wears with a given line. For that, rely on the guide maker’s statements for the specific ring."
            }
          ]
        },
        {
          "heading": "Ring size matters more than material",
          "blocks": [
            {
              "type": "p",
              "text": "The bore decides whether your leader knot passes cleanly, so check knot clearance before you choose the material. See braid and leader knots for how to check clearance, and what guide size numbers mean for how sizes are labelled."
            },
            {
              "type": "p",
              "text": "Torzite’s larger bore lets you go down a size. Fuji says titanium SiC guides of size 12 and smaller can be one size smaller in titanium Torzite. In Fuji’s 2023 reference example for a 5 ft 6 in rod, the size 5 positions (KB5, LG5 and KT5) become size 4.5 in Torzite (KB4.5, KG4.5F and KT4.5), while the larger reduction guides stay the same. Pull your actual knot through the smaller ring before you commit."
            }
          ]
        },
        {
          "heading": "Check every ring before fitting and after a knock",
          "blocks": [
            {
              "type": "p",
              "text": "A cracked or chipped ring cuts line, whatever it is made of. A common bench check is to draw a cotton bud or a piece of nylon stocking through the ring: fibres snag on a crack or chip that is hard to see. Do it before wrapping, and again after a rod has been knocked against a boat rail or dropped. If a ring is damaged, see replacing a damaged guide ring."
            }
          ]
        },
        {
          "heading": "Example: a braid softbait rod",
          "blocks": [
            {
              "type": "p",
              "text": "Illustrative only, not a K-Labs build record. A 2.1 m (7 ft) softbait spinning rod with PE braid and a fluorocarbon leader calls for SiC or Torzite throughout on Fuji’s guidance, because braid is in contact with every ring. On a budget, SiC on stainless frames is the sound choice. Where light tip weight is the priority, keep SiC on the larger reduction guides and put Torzite on the running guides and tip-top, where the lighter ring matters most."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: SiC ring (Japanese)"
            },
            {
              "type": "p",
              "text": "Fuji: TORZITE ring (Japanese)"
            },
            {
              "type": "p",
              "text": "Fuji: reference guide specifications, 2023 (PDF, Japanese)"
            },
            {
              "type": "p",
              "text": "Fuji: titanium KB guide sheet (PDF, Japanese)"
            },
            {
              "type": "p",
              "text": "Batson Enterprises: ALPS rod components"
            },
            {
              "type": "p",
              "text": "Kyocera: Vickers hardness of fine ceramics"
            },
            {
              "type": "p",
              "text": "Kyocera: fracture toughness of fine ceramics"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Performance figures are the manufacturers’ own. Prices and ranges change, so check current listings."
            }
          ]
        }
      ]
    },
    {
      "id": "how-do-i-select-a-tip-top-guide",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing a tip-top guide for a rod blank",
      "summary": "Specify the tube fit and the line opening separately when replacing a tip top or ordering one for a new blank.",
      "aliases": [
        "How do I select a tip-top guide?",
        "select a tip-top guide",
        "How to select a tip-top guide"
      ],
      "tags": [
        "components",
        "materials"
      ],
      "source": "Fuji Kogyo, LG stainless-frame tip-top specifications (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_LG_stain.pdf) | North Fork Composites, Freshwater Rod Blanks (https://northforkcomposites.com/freshwater-rod-blanks/) | Fuji Kogyo, TORZITE ring technical reference (https://www.fujitackle.com/fujitackle/onlyone/torzite/) | Fuji Kogyo, 2023 reference guide specifications (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | K-Labs damaged tip-top insert guide (https://klabs.co.nz/how-to-replace-a-fishing-rod-tip/) | Mud Hole: replacing a tip-top (https://mudhole.com/blogs/tips-tricks/6-simple-steps-to-replace-a-tip-top). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-choose-guide-ring-material",
        "should-i-use-titanium-guide-frames",
        "how-should-i-record-measurements-in-millimetres-and-inches",
        "recording-a-rod-tip-repair"
      ],
      "sections": [
        {
          "heading": "Measure the fitting location",
          "blocks": [
            {
              "type": "p",
              "text": "Compare the blank at the fitting location with the specified inside diameter of the tube. On Fuji’s LG sheet, ring and pipe sizes are listed together, while the drawing’s O/D column describes the tube exterior. Use the pipe fit and the units specified for the exact model."
            }
          ]
        },
        {
          "heading": "Tube sizes and fitting",
          "blocks": [
            {
              "type": "p",
              "text": "Mud Hole explains that tip-top tube sizes are the numerator of a fraction of 64ths of an inch, so a size 6 tube is 6/64 in inside. Common sizes run from about 3.5 to 12."
            },
            {
              "type": "table",
              "caption": "Tube size conversions, 64ths of an inch to millimetres",
              "columns": [
                "Tube size",
                "Inches",
                "Millimetres"
              ],
              "rows": [
                [
                  "4",
                  "4/64 in",
                  "1.6 mm"
                ],
                [
                  "5",
                  "5/64 in",
                  "2.0 mm"
                ],
                [
                  "6",
                  "6/64 in",
                  "2.4 mm"
                ],
                [
                  "8",
                  "8/64 in",
                  "3.2 mm"
                ],
                [
                  "10",
                  "10/64 in",
                  "4.0 mm"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Some makers, Fuji among them, also give the tube’s inside diameter in millimetres on their drawings; use the figure for the exact model. Measure the blank about a tube’s length down from the tip, where the tube will actually sit."
            },
            {
              "type": "table",
              "caption": "Fitting a tip-top",
              "columns": [
                "Adhesive",
                "Use",
                "Removal"
              ],
              "rows": [
                [
                  "Tip-top hot-melt",
                  "The usual choice; allows alignment while warm and later replacement",
                  "Gentle heat on the tube, then pull straight off"
                ],
                [
                  "Epoxy",
                  "Where the blank or tip-top maker specifies it, or heat would harm a finish",
                  "Much harder: ask the maker. Do not keep heating; if a straight pull fails after a few short passes, cut the tube away or refer the rod"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "caution",
              "text": "Heat the tube, not the blank, and keep a flame moving rather than holding it in one place. Never twist an old tip-top off; Mud Hole says to pull it straight off to avoid further damage. If the adhesive is unknown and the top will not move after a few short passes, stop rather than adding heat, and keep flames away from any open solvent."
            }
          ]
        },
        {
          "heading": "Check the line opening",
          "blocks": [
            {
              "type": "p",
              "text": "Compare the clear opening with the last running guides and the actual leader knot. For example, if a top has the right tube but catches the knot that passes through every runner, keep the tube requirement and look for a different ring option. Record the exact model and both sizes on the build sheet."
            }
          ]
        },
        {
          "heading": "Check the blank before matching a repair part",
          "blocks": [
            {
              "type": "p",
              "text": "Check whether the insert alone is damaged or the blank itself has fractured. Stop fishing if the ring is sharp or the blank shows damage. For an intact blank, confirm the tube fit over its intended seating length and test the actual leader knot through the ring. The K-Labs damaged tip-top insert guide shows common clues such as frayed line and a rough insert."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 2 of the complete guide: choose a blank and compatible components."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Mud Hole: replacing a tip-top"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "Choosing a Tip-Top Guide: Tube and Ring Sizes | K-Labs Studio",
      "metaDescription": "How to choose a rod tip-top: tube sizes in 64ths of an inch and millimetres, ring size, Fuji LG figures, and fitting with hot-melt or epoxy.",
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-select-guides-for-braid-and-leader-knots",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing guides for braid and leader knots",
      "seoTitle": "Guides for Braid and Leader Knots: Ring Sizes | K-Labs Studio",
      "summary": "The knot, not the braid, sets the smallest running ring. Measure the knot you tie, compare it with the ring’s inside diameter, and pull it through every guide.",
      "metaDescription": "Choosing rod guides for braid and leader knots: why the knot sets ring size, comparing knots with Fuji’s inside diameters, the tip-top, and a test first.",
      "aliases": [
        "How do I select guides for braid and leader knots?",
        "leader knot through guides",
        "FG knot guide size",
        "guide size for braid",
        "knot catching in guides",
        "braid guide size"
      ],
      "tags": [
        "guides",
        "braid",
        "knots"
      ],
      "source": "Fuji: how to read product codes, with ring dimension table (Japanese) (https://www.fujitackle.com/fujitackle/productcode/) | Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | Fuji: LG tip-top specifications (PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_LG_stain.pdf). Checked 27 Dec 2026.",
      "related": [
        "how-does-line-diameter-affect-a-guide-train",
        "what-does-guide-size-numbering-mean",
        "how-do-i-select-a-tip-top-guide",
        "how-do-i-decide-whether-a-blank-suits-braid"
      ],
      "sections": [
        {
          "heading": "The knot sets the ring",
          "blocks": [
            {
              "type": "p",
              "text": "A braid main line is fine, but the leader is thicker and the knot joining them is bulkier still. If the knot sits on the reel at the start of a cast, as it does with a long leader, it has to pass every guide on the way out and back. The smallest running guides and the tip-top therefore have to clear the knot, not the braid. Main line diameter matters more in the reduction guides; see how line diameter affects a guide train."
            }
          ]
        },
        {
          "heading": "Comparing knot and ring",
          "blocks": [
            {
              "type": "p",
              "text": "The figure to compare is the ring’s inside diameter, which is smaller than its size number. Fuji’s ring dimension table gives it for each ring type, and the types differ: the table below is for SiC S rings only. A Torzite or a thicker LH ring of the same size number has a different opening, so read the row for the exact ring you will fit."
            },
            {
              "type": "table",
              "caption": "Inside diameters of small Fuji SiC (S) rings, from Fuji’s table",
              "columns": [
                "Size",
                "Inside diameter (mm)"
              ],
              "rows": [
                [
                  "4",
                  "2.3"
                ],
                [
                  "4.5",
                  "2.6"
                ],
                [
                  "5",
                  "3.1"
                ],
                [
                  "5.5",
                  "3.7"
                ],
                [
                  "6",
                  "4.4"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "steps",
              "items": [
                "Tie the knot you will actually fish, with the actual braid and leader.",
                "Measure its thickest point with callipers, and note its shape: a slim, tapered knot passes rings that a bulky one with tag ends will not.",
                "Compare with the inside diameter of the smallest running guide and the tip-top. A knot close to the ring’s opening will tick or catch.",
                "Pull the knot through the taped guides by hand, in both directions, before committing to the size. Confirm it in gentle casts once the rod is finished and fully cured."
              ]
            }
          ]
        },
        {
          "heading": "The tip-top",
          "blocks": [
            {
              "type": "p",
              "text": "The tip-top is often the tightest point, and the first and last ring the knot meets. Match its ring to the running guides, or go a size larger if the knot ticks there. Choosing a tip-top guide covers tube size and frame."
            }
          ]
        },
        {
          "heading": "A record for the build",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Main line: maker, product and stated diameter.",
                "Leader: strength, diameter and length.",
                "Knot: name and measured thickness.",
                "The smallest running ring and tip-top, with their inside diameters, and where the knot first catches, if it does."
              ]
            },
            {
              "type": "p",
              "text": "Size numbers are explained in what rod guide size numbers mean, and whether the blank itself suits braid in checking whether a rod blank suits braid."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: how to read product codes, with ring dimension table (Japanese)"
            },
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: LG tip-top specifications (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-does-line-diameter-affect-a-guide-train",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How line diameter affects a guide train",
      "seoTitle": "Does Line Diameter Change Guide Size or Spacing? | K-Labs Studio",
      "summary": "Thin braid lets the guides come smaller and closer to the reel, as Fuji’s PE layouts show; a thick leader or knot sets the minimum running ring size.",
      "metaDescription": "How line diameter affects rod guides: why thin PE braid allows smaller guides closer to the reel, how the leader knot sets ring size, and what to check.",
      "aliases": [
        "How does line diameter affect a guide train?",
        "line diameter and guide size",
        "do I need bigger guides for thicker line",
        "PE line guide layout"
      ],
      "tags": [
        "guides",
        "line",
        "braid"
      ],
      "source": "Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-select-guides-for-braid-and-leader-knots",
        "how-does-reel-size-influence-spinning-guide-placement",
        "what-is-the-difference-between-spinning-and-casting-guide-trains",
        "how-do-i-decide-whether-a-blank-suits-braid"
      ],
      "sections": [
        {
          "heading": "Two effects, in two parts of the rod",
          "blocks": [
            {
              "type": "p",
              "text": "Line diameter matters in two separate places. In the reduction guides, thin, light and supple line passes the guides with less resistance, which is why braid layouts can bring the guides closer to the reel. In the running guides and tip, the thickest thing that has to pass, usually the leader knot, sets the smallest ring you can use. Main line diameter on its own does not tell you either."
            }
          ]
        },
        {
          "heading": "Thin braid in the reduction guides",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s 2023 reference sheets say that PE (braid) is several times stronger than nylon or fluorocarbon of the same size, and that because it is thin, light and supple it meets less guide resistance. For some rods, Fuji says, that allows the guides to sit closer to the reel than with nylon or fluorocarbon. It gives two kinds of rod where this is most likely to help: rods that cast a reasonable weight, and rods whose butt bends well and recovers strongly."
            },
            {
              "type": "list",
              "items": [
                "Move the guides in small steps; Fuji warns that moving them too far forward can upset the bend and risk breaking the rod.",
                "Do not add guides first. Adjust the spacing with the same number, and add a guide only in the light tip section if needed.",
                "Distance does not always improve, and can fall. Fuji says to tape the guides and test-cast before fixing them, at the builder’s own risk; the stripper guide page sets out the limits."
              ]
            },
            {
              "type": "p",
              "text": "Fuji’s area-rod sheets show the difference in practice: they publish separate monofilament and PE example layouts for the same rod lengths."
            }
          ]
        },
        {
          "heading": "The leader knot in the running guides",
          "blocks": [
            {
              "type": "p",
              "text": "A fine braid can be joined to a leader several times its diameter, with a knot that is bulkier still. If the knot sits on the reel at the start of a cast, it has to pass every guide. Size the running guides and tip-top for the knot, not the braid; guides for braid and leader knots explains how to test it."
            }
          ]
        },
        {
          "heading": "Comparing two lines on one rod",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Keep the reel and the taped guide layout fixed.",
                "Change one thing at a time: the main line, then the leader, then the knot.",
                "After each change, pull the knot through every guide by hand, in both directions.",
                "Record which way each change moved the result: catching sooner, later or not at all.",
                "If only one rig catches, change the guide it catches on, not the whole train."
              ]
            },
            {
              "type": "p",
              "text": "Whether the blank itself suits braid is a separate question; see whether a blank suits braid."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-does-reel-size-influence-spinning-guide-placement",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How reel size affects spinning guide placement",
      "seoTitle": "How Reel Size Affects Spinning Rod Guides | K-Labs Studio",
      "summary": "A bigger reel throws wider coils from higher off the blank, so the first guide needs a larger ring and sits farther up. Measure the reel in its seat.",
      "metaDescription": "How spinning reel size changes guide placement: spool diameter and height, how the first guide moves, why a box size is not enough, and how to measure the reel.",
      "aliases": [
        "How does reel size influence spinning-guide placement?",
        "reel size and guide placement",
        "spinning reel size butt guide",
        "does reel size matter for guide spacing",
        "bigger reel bigger guides"
      ],
      "tags": [
        "guides",
        "reel",
        "spinning"
      ],
      "source": "Fuji: 2023 reference guide specifications, spinning procedures (new guide concept and KR concept). Checked 27 Dec 2026.",
      "related": [
        "where-should-the-stripper-guide-sit-on-a-spinning-rod",
        "how-do-i-determine-guide-spacing-on-a-spinning-rod",
        "can-a-rod-be-designed-for-more-than-one-reel",
        "how-should-i-measure-guide-positions"
      ],
      "sections": [
        {
          "heading": "Two measurements matter",
          "blocks": [
            {
              "type": "p",
              "text": "Two dimensions of the reel decide where the first guides go: the spool lip diameter, which sets how wide the line spirals as it leaves, and the spool’s height above the blank, which sets where that spiral starts. Fuji’s spinning procedures are built on both. Both usually grow with reel size, but not always: a deeper spool or a different reel body can change one without the other, so measure both."
            }
          ]
        },
        {
          "heading": "Why the butt guide moves",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji describes the line leaving a spinning spool as a spiral that forms a cone, with the spool as its base. The reel’s centre line slopes towards the rod at about 4°, so it eventually crosses the blank. In its KR concept, the butt guide sits where the reel’s centre line, running through the ring, touches the inside of the ring on the side nearest the blank. Raise the spool, and the centre line meets a given ring height farther up the blank. The stripper guide page shows this with a diagram."
            },
            {
              "type": "p",
              "text": "In Fuji’s older new guide concept, the final reduction guide sits near the point where the centre line meets the rod, and the guides before it are sized to fit the cone. A larger spool makes a wider cone, so those guides need larger rings too."
            }
          ]
        },
        {
          "heading": "Measure the reel, not the box",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Fit the reel in the seat at the position it will be fished, with the seat locked.",
                "Measure the spool lip diameter.",
                "Measure from the blank to the centre of the spool lip, square to the blank.",
                "Record both, with the reel model and spool, because two reels with the same size number can differ."
              ]
            },
            {
              "type": "p",
              "text": "A size number such as 2500 or 4000 is a maker’s own scale, not a dimension. Reels with the same number from different makers, or deep and shallow spools on the same reel, put the line in different places."
            }
          ]
        },
        {
          "heading": "Changing reel on an existing rod",
          "blocks": [
            {
              "type": "list",
              "items": [
                "A smaller reel on a rod set for a larger one usually casts acceptably, but the line meets the butt guide low in the ring.",
                "A larger reel on a rod set for a smaller one is more likely to cause line slap and lost distance, because the coils hit a ring that is too small and too close."
              ]
            },
            {
              "type": "p",
              "text": "If a rod must suit two reels, lay it out for the one fished most, or deliberately for the larger, and check it with both; see whether a rod can be designed for more than one reel. For the full spinning layout, see guide spacing on a spinning rod and where the stripper guide should sit on a spinning rod."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "should-i-position-the-reel-seat-before-spacing-guides",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Setting reel-seat position before guide spacing",
      "seoTitle": "Position the Reel Seat Before Spacing Guides? | K-Labs Studio",
      "summary": "Fix the seat, handle and reel first. The first guides are placed from the reel, so moving the seat later moves every reduction station with it.",
      "metaDescription": "Why the reel seat position must be fixed before guide spacing, what moving the seat does to the first guides, and how to recheck a layout after a handle change.",
      "aliases": [
        "Should I position the reel seat before spacing guides?",
        "position the reel seat before spacing guides",
        "reel seat position and guide spacing",
        "handle length guide spacing",
        "move reel seat after guides"
      ],
      "tags": [
        "reel seats",
        "guides",
        "spacing"
      ],
      "source": "Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-measure-reel-seat-position",
        "how-does-reel-size-influence-spinning-guide-placement",
        "how-do-i-determine-guide-spacing-on-a-casting-rod",
        "how-should-i-measure-guide-positions"
      ],
      "sections": [
        {
          "heading": "The reel is the start of the guide train",
          "blocks": [
            {
              "type": "p",
              "text": "Every first-guide method starts from the reel. Fuji’s spinning methods use the reel’s centre line; its casting method uses the level-wind. If the seat moves after the guides are spaced, the reel moves with it, and the first guide is now in the wrong place. Fuji’s baitcasting procedure puts it plainly: set the grip lengths and reel seat position first, because the distance from the reel to the butt guide matters most."
            }
          ]
        },
        {
          "heading": "The order to work in",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Decide the rear grip length for how the rod will be fished and held.",
                "Dry-fit the handle and seat, and fit the reel.",
                "Mark the seat position on the blank and note the reference you measured from.",
                "Only then lay out the first guide and the rest of the train."
              ]
            }
          ]
        },
        {
          "heading": "If the seat moves",
          "blocks": [
            {
              "type": "p",
              "text": "Suppose a customer asks for a rear grip 50 mm longer after the guides are taped. The seat, and the reel, move 50 mm up the blank. On a casting rod, the butt guide is now 50 mm closer to the level-wind than the layout intended. On a spinning rod, the line from a reel 50 mm further forward meets the butt guide at a different point. The guides further up the rod are usually unaffected."
            },
            {
              "type": "steps",
              "items": [
                "Move the seat and reel, and keep the old layout on the drawing.",
                "Re-set the first guide from the reel by the method you used before.",
                "Check the reduction guides against the new first guide.",
                "Do a static check before wrapping."
              ]
            },
            {
              "type": "p",
              "text": "Choosing the grip length is covered in how to measure reel seat position. For the layouts themselves, see guide spacing on a casting rod and how reel size affects spinning guide placement. Guide positions are marked as described in how to measure guide positions."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "should-i-use-titanium-guide-frames",
      "category": "components",
      "status": "verified",
      "published": "2026-11-28",
      "updated": "2026-12-27",
      "title": "Titanium or stainless guide frames: when titanium is worth it",
      "seoTitle": "Titanium vs Stainless Rod Guide Frames | K-Labs Studio",
      "summary": "Choose titanium where tip weight or corrosion matters. Fuji’s titanium weighs about 40% less than stainless; on heavy or well-rinsed rods, stainless is fine.",
      "metaDescription": "Titanium guide frames weigh about 40% less than stainless and resist corrosion: when they are worth the cost, where they matter, and what still needs rinsing.",
      "aliases": [
        "Should I use titanium guide frames?",
        "use titanium guide frames",
        "titanium vs stainless guides",
        "are titanium guides worth it",
        "titanium rod guides saltwater"
      ],
      "tags": [
        "components",
        "materials",
        "guides",
        "saltwater"
      ],
      "source": "Fuji Kogyo: titanium frame (https://www.fujitackle.com/fujitackle/onlyone/titaniumframe/); product codes (https://www.fujitackle.com/fujitackle/productcode/); Titanium KB sheet (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_KB_titanium.pdf) | Batson Enterprises: ALPS rod components (https://batsonenterprises.com/alps-rod-components-tools) | OpenStax University Physics Vol. 1, 10.4 Moment of inertia (https://openstax.org/books/university-physics-volume-1/pages/10-4-moment-of-inertia-and-rotational-kinetic-energy). Checked 27 Dec 2026. | Fuji’s materials table (specific gravity, tensile and yield strength, hardness) is an image on the product-code page (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/01/8c4d1091065241ce9958af35f1b16a22-1024x342.png): 比重 5.03 / 4.51 / 7.93 gives the 63% and 57%. Fuji’s 4× strength matches none of the tabulated ratios; its basis is unstated.",
      "related": [
        "how-do-i-choose-guide-ring-material",
        "how-do-i-compare-guide-sets-by-total-weight",
        "how-do-i-select-a-tip-top-guide",
        "how-should-i-clean-saltwater-fishing-rods"
      ],
      "sections": [
        {
          "heading": "What titanium gives you",
          "blocks": [
            {
              "type": "p",
              "text": "The case for titanium rests on two things: less weight where weight matters, and freedom from rust where a rod may not be rinsed promptly. Both are real, but neither applies equally to every rod or every guide, so the useful question is where on the rod titanium earns its price."
            },
            {
              "type": "p",
              "text": "Fuji describes titanium as lighter than stainless, resistant to rust, and its highest grade of frame material. It uses two grades, high-tensile titanium and pure titanium, chosen by model and size. Fuji gives the lightness of high-tensile and pure titanium as 63% and 57% compared with stainless. Its own materials table, on its product-code page, explains the figures: specific gravities of 5.03 for high-tensile titanium, 4.51 for pure titanium and 7.93 for stainless, so a frame of the same volume weighs 63% or 57% as much in titanium, roughly 40% less. Fuji also quotes its high-tensile titanium at four times the strength of stainless without stating the basis; its table gives about 2.8 times the tensile strength (1,474.9 against 519.4 MPa) and about 7 times the yield strength. Fuji says both grades share the same high corrosion resistance."
            },
            {
              "type": "p",
              "text": "Two limits are worth knowing. Fuji’s titanium tip-tops have a titanium frame but a stainless tube, so they still need care after fishing. The ring is a separate choice: a titanium frame can carry SiC, Torzite or another insert, so compare ring material on its own merits."
            }
          ]
        },
        {
          "heading": "Where on the rod it matters",
          "blocks": [
            {
              "type": "p",
              "text": "A gram near the tip does far more than a gram near the reel. How heavy a rod feels to swing depends on each mass multiplied by the square of its distance from your hand: its moment of inertia, explained in OpenStax University Physics. Separately, extra mass near the tip slows the tip’s recovery after a cast or strike, because the blank’s stiffness has more to move at the point where it is least stiff."
            },
            {
              "type": "p",
              "text": "Illustrative example: on a 2.1 m rod held about 0.35 m from the butt, the tip-top is roughly 1.75 m from your hand and the butt guide roughly 0.5 m. For swing weight, a gram at the tip counts (1.75 ÷ 0.5)² = 12.25 times as much as a gram at the butt guide. Spend on titanium for the tip-top and running guides first. The large reduction guides close to the reel add the least."
            }
          ]
        },
        {
          "heading": "When to choose titanium, and when stainless is enough",
          "blocks": [
            {
              "type": "table",
              "caption": "A practical split. The exact saving depends on the models and sizes you compare.",
              "columns": [
                "Rod",
                "Frames",
                "Reason"
              ],
              "rows": [
                [
                  "Light lure, finesse and softbait rods",
                  "Titanium, at least from the mid-section to the tip",
                  "Tip weight is a large share of the rod’s feel"
                ],
                [
                  "Saltwater rods that may go away wet",
                  "Titanium",
                  "Corrosion resistance; stainless can stain or pit if stored wet"
                ],
                [
                  "Saltwater rods rinsed after every trip",
                  "Either; stainless is good value",
                  "Routine care removes most of the corrosion risk"
                ],
                [
                  "Heavy surf, boat and jig rods",
                  "Stainless, or titanium on the tip section only",
                  "Guide weight is a small share of a heavy rod"
                ],
                [
                  "Freshwater general use",
                  "Stainless",
                  "Little corrosion risk; budget goes further on the blank"
                ]
              ]
            },
            {
              "type": "p",
              "text": "If you want lightness without paying for titanium throughout, a mixed train is a reasonable compromise: stainless reduction guides and titanium running guides and tip-top. Keep the frame finish consistent so the rod looks deliberate."
            }
          ]
        },
        {
          "heading": "Read the part number, not the colour",
          "blocks": [
            {
              "type": "p",
              "text": "Frame colour does not tell you the metal. Batson’s ALPS range lists titanium frames in series such as Titanium MXN and Titanium XN, and also lists “Ti Chrome PVD over SS316”, a titanium-coloured finish on a stainless frame. Check the frame material in the listing."
            },
            {
              "type": "p",
              "text": "Fuji marks its titanium frames in the part number. On Fuji’s titanium KB guide sheet, for example, the titanium versions are coded T-KBTG and T-KBSG. Compare the stainless and titanium versions of the same model and size, and use the published weight for each part. Comparing guide sets by total weight explains how to add up a full set."
            }
          ]
        },
        {
          "heading": "Care still matters",
          "blocks": [
            {
              "type": "p",
              "text": "Titanium resists corrosion. It does not remove the need to rinse. Salt and grit still collect around rings, tip-top tubes, reel seats and wraps, so rinse a saltwater rod in fresh water after use. See cleaning saltwater rods."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: titanium frames (Japanese)"
            },
            {
              "type": "p",
              "text": "Fuji: how to read product codes (Japanese)"
            },
            {
              "type": "p",
              "text": "Fuji: titanium KB guide sheet (PDF, Japanese)"
            },
            {
              "type": "p",
              "text": "Batson Enterprises: ALPS rod components"
            },
            {
              "type": "p",
              "text": "OpenStax: moment of inertia"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Weight and strength figures are Fuji’s own."
            }
          ]
        }
      ]
    },
    {
      "id": "what-does-guide-size-numbering-mean",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What fishing rod guide size numbers mean",
      "seoTitle": "Rod Guide Sizes Explained: What the Numbers Mean | K-Labs Studio",
      "summary": "The size is close to the ring’s outside diameter in millimetres. The opening is smaller: a Fuji size 10 SiC S ring is 7.6 mm inside, an F ring 8.1 mm.",
      "metaDescription": "What rod guide size numbers mean: ring outside diameter vs inside opening, Fuji’s ring dimension table, tip-top tube sizes, and what to record to replace one.",
      "aliases": [
        "What does guide size numbering mean?",
        "rod guide sizes explained",
        "guide ring size chart",
        "what size rod guide do I need",
        "tip top tube size"
      ],
      "tags": [
        "guides",
        "components",
        "tip-tops"
      ],
      "source": "Fuji: how to read product codes, with ring dimension table (Japanese) (https://www.fujitackle.com/fujitackle/productcode/) | Fuji: LG tip-top specifications (PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_LG_stain.pdf) | Mud Hole: replacing a tip-top (https://mudhole.com/blogs/tips-tricks/6-simple-steps-to-replace-a-tip-top). Checked 27 Dec 2026.",
      "related": [
        "can-i-replace-a-damaged-guide-ring",
        "how-do-i-select-a-tip-top-guide",
        "how-do-i-select-guides-for-braid-and-leader-knots",
        "how-do-i-choose-guide-ring-material"
      ],
      "sections": [
        {
          "heading": "Size number, outside and inside",
          "blocks": [
            {
              "type": "p",
              "text": "A guide size such as 10 or 25 names the ring, and it is close to the ring’s outside diameter in millimetres. What the line and knots pass through is the inside diameter, which is smaller, and depends on the ring type because rings differ in thickness. Fuji publishes both in its ring dimension table."
            },
            {
              "type": "table",
              "caption": "Selected figures from Fuji’s ring dimension table, in millimetres",
              "columns": [
                "Size",
                "Outside diameter (most rings)",
                "Inside: SiC S ring",
                "Inside: F ring"
              ],
              "rows": [
                [
                  "6",
                  "6.1",
                  "4.4",
                  "4.8"
                ],
                [
                  "10",
                  "9.8",
                  "7.6",
                  "8.1"
                ],
                [
                  "20",
                  "18.3",
                  "15.3",
                  "16.0"
                ],
                [
                  "30",
                  "29.4",
                  "25.5",
                  "26.4"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "So a size 10 SiC ring opens to 7.6 mm, while Fuji’s F-type ring of the same size opens to 8.1 mm. When a leader knot is tight through the guides, the inside diameter is the figure that matters; see guides for braid and leader knots."
            }
          ]
        },
        {
          "heading": "Reading a guide code",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s codes combine the frame, ring material and size. Its 2023 surf sheets list guide set T-RVSG25H6 with titanium RV frames and SiC rings starting at size 25, and T-RVTG25FH6 with the same frames and Torzite rings, so the S and T in those codes follow the ring material. Fuji’s how-to-read page explains other letters, such as the T- mark on its titanium frames and P for a polished finish. Read the key for the maker and series you are buying, because the letters are not shared between makers."
            }
          ]
        },
        {
          "heading": "Tip-top sizes",
          "blocks": [
            {
              "type": "p",
              "text": "A tip-top has two sizes: the ring, as above, and the tube that fits over the blank. Mud Hole explains that tube sizes are in 64ths of an inch, so a size 6 tube is 6/64 in (about 2.4 mm) inside. Measure the blank tip where the tube will sit, not the tube’s outside diameter; Fuji’s LG drawing gives the ring and tube figures separately."
            }
          ]
        },
        {
          "heading": "Ordering a replacement",
          "blocks": [
            {
              "type": "list",
              "items": [
                "The guide code, if it is marked or recorded.",
                "The ring size and ring material.",
                "The frame type and height, and single or double foot.",
                "For a tip-top, the tube size measured at the blank tip."
              ]
            },
            {
              "type": "p",
              "text": "Replacing a damaged guide is covered in can a damaged guide ring be replaced, tip-tops in choosing a tip-top guide, and ring materials in choosing guide ring material."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: how to read product codes, with ring dimension table (Japanese)"
            },
            {
              "type": "p",
              "text": "Fuji: surf and sport-casting reference specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: LG tip-top specifications (PDF)"
            },
            {
              "type": "p",
              "text": "Mud Hole: replacing a tip-top"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-the-difference-between-spinning-and-casting-guide-trains",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Spinning and casting guide trains compared",
      "seoTitle": "Spinning vs Casting Rod Guides: How They Differ | K-Labs Studio",
      "summary": "Spinning guides tame wide coils off a fixed spool with large, tall rings below the blank; casting guides take a straight line on top.",
      "metaDescription": "Spinning vs casting guide trains: line path from the reel, guide sizes and heights, guides on the underside or on top, published example layouts, and spacing.",
      "aliases": [
        "What is the difference between spinning and casting guide trains?",
        "spinning vs casting guides",
        "baitcaster vs spinning rod guides",
        "can I put spinning guides on a casting rod",
        "casting rod guides on top"
      ],
      "tags": [
        "guides",
        "spinning",
        "casting",
        "casting rod guides on top"
      ],
      "source": "Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf) | American Tackle: TiForged double-foot casting kit spacing (PDF) (https://www.americantackle.us/_files/ugd/8bdd64_7d4c307b983948e3a3bbfe6ddc2d52c9.pdf). Checked 27 Dec 2026.",
      "related": [
        "how-do-i-determine-guide-spacing-on-a-spinning-rod",
        "how-do-i-determine-guide-spacing-on-a-casting-rod",
        "what-is-the-difference-between-reduction-guides-and-running-guides",
        "what-is-a-spiral-wrapped-casting-rod"
      ],
      "sections": [
        {
          "heading": "Two different line paths",
          "blocks": [
            {
              "type": "table",
              "caption": "Spinning and casting guide trains",
              "columns": [
                "",
                "Spinning",
                "Casting (level-wind)"
              ],
              "rows": [
                [
                  "Line leaves the reel",
                  "In wide coils off the end of a fixed spool",
                  "Nearly straight, from a set height"
                ],
                [
                  "Guides sit",
                  "Under the blank, below the reel",
                  "On a conventional layout, on top of the blank, the same side as the reel; a spiral layout turns them to the underside"
                ],
                [
                  "First guides",
                  "Large, tall rings that gather and narrow the coils",
                  "A modest ring that lowers the line towards the blank"
                ],
                [
                  "Under load",
                  "Stable, because the guides already face the load",
                  "The rod tends to roll over towards the load"
                ]
              ],
              "layout": "stack"
            }
          ]
        },
        {
          "heading": "Published examples",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s KR area-rod spinning sets use three reduction guides of sizes 20, 10 and 5.5, then size 4 running guides and a size 4 tip-top. Fuji’s casting procedure starts with a KW10 butt guide about 500 mm from the level-wind. American Tackle’s 7 ft 0 in double-foot casting chart places eight guides plus the tip-top, spaced progressively closer towards the tip; the K-Labs casting spacing page works through it."
            },
            {
              "type": "p",
              "text": "The size of the first guide tells the story: a spinning rod’s first ring can be twice the size of a casting rod’s, because it has to catch the coils off the spool."
            }
          ]
        },
        {
          "heading": "Can you swap them?",
          "blocks": [
            {
              "type": "p",
              "text": "Putting a spinning reel on a casting rod, or the other way round, puts the line through guides designed for a different path, and on the wrong side of the blank. Lay out the guides for the reel the rod will be fished with, using the spacing method for that type: guide spacing on a spinning rod or guide spacing on a casting rod. The jobs of the spinning guides are set out in reduction guides versus running guides, and the rolling tendency of casting rods in what a spiral-wrapped casting rod is."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "American Tackle: TiForged double-foot casting kit spacing (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-a-choke-point-in-spinning-guide-layouts",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What a spinning guide choke point does",
      "seoTitle": "Choke Point in Spinning Rod Guides, Explained | K-Labs Studio",
      "summary": "The guide where a spinning reel’s coils have been gathered into a straight line. Fuji sets it differently in its two systems; choking too fast costs distance.",
      "metaDescription": "What the choke point is in a spinning rod guide layout, where Fuji places it in its new guide and KR concepts, and why choking too fast costs distance.",
      "aliases": [
        "What is a choke point in spinning-guide layouts?",
        "a choke point in spinning-guide layouts",
        "choke guide",
        "final choke point",
        "line choke spinning rod"
      ],
      "tags": [
        "guides",
        "spacing",
        "spinning"
      ],
      "source": "Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-is-the-difference-between-reduction-guides-and-running-guides",
        "where-should-the-stripper-guide-sit-on-a-spinning-rod",
        "what-is-the-kr-concept-guide-system",
        "how-do-i-determine-guide-spacing-on-a-spinning-rod"
      ],
      "sections": [
        {
          "heading": "What chokes",
          "blocks": [
            {
              "type": "p",
              "text": "Line leaves a spinning spool in a wide spiral. The first few guides narrow that spiral; Fuji calls them choke guides. The choke point is the guide where the spiral has been narrowed to a straight line. From there to the tip, the guides only have to carry a straight line, so they can be small and low."
            }
          ]
        },
        {
          "heading": "Where Fuji puts it",
          "blocks": [
            {
              "type": "table",
              "caption": "The choke point in Fuji’s two spinning methods",
              "columns": [
                "Method",
                "Choke point",
                "After it"
              ],
              "rows": [
                [
                  "New guide concept",
                  "Final choke guide near where the reel’s centre line meets the rod",
                  "Guides as light and small as line resistance allows"
                ],
                [
                  "KR concept",
                  "The belly (first running) guide, about halfway from butt guide to tip",
                  "Tip guides the same ring size as the tip-top"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "In the KR concept, the second and third choke guides are placed between the butt guide and the belly guide, on the straight line joining their ring centres. Fuji’s area-rod sheets show it in a typical set: three KL reduction guides, sizes 20H, 10H and 5.5M, then KB and KT guides of size 4 matching a size 4 tip-top."
            }
          ]
        },
        {
          "heading": "Too fast a choke",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji warns that choking the line too abruptly reduces distance and causes casting tangles, so the guides should be chosen and placed to suit the lure, line and rod action. Short casts, wind knots or the line slapping the reduction guides point to a choke that is too fast or too close to the reel."
            }
          ]
        },
        {
          "heading": "Checking it on the rod",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Tape the reduction guides and first running guide at your starting positions, with the reel fitted.",
                "Pull line off the spool by hand and look from behind the reel: the line should narrow steadily and run straight through the choke guide. This shows the hand-drawn path only; how coils behave in flight shows in casts.",
                "Do a static check before fixing the positions, then judge casting on the finished, fully cured rod."
              ]
            },
            {
              "type": "p",
              "text": "Fuji’s taped test-cast before wrapping is part of its PE adjustment method; the stripper guide page sets out when it applies and its limits. How the reduction guides differ from running guides is on that page, and the full KR method in what the KR concept guide system is."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-the-difference-between-reduction-guides-and-running-guides",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Reduction guides versus running guides",
      "seoTitle": "Reduction, Choke and Running Guides Explained | K-Labs Studio",
      "summary": "Reduction guides gather the line off a spinning spool and narrow it to the choke point; small, low running guides carry it on to the tip.",
      "metaDescription": "Reduction, choke and running guides on a spinning rod: what each does, how Fuji’s KR and new guide concept sequences differ, and how to replace one correctly.",
      "aliases": [
        "What is the difference between reduction guides and running guides?",
        "reduction guides and running guides",
        "reduction guide",
        "running guides",
        "spinning rod guide types"
      ],
      "tags": [
        "guides",
        "spinning",
        "spacing"
      ],
      "source": "Fuji: reference guide specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF) (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf). Checked 27 Dec 2026.",
      "related": [
        "what-is-a-choke-point-in-spinning-guide-layouts",
        "what-is-the-kr-concept-guide-system",
        "where-should-the-stripper-guide-sit-on-a-spinning-rod",
        "can-i-replace-a-damaged-guide-ring"
      ],
      "sections": [
        {
          "heading": "Three jobs along the rod",
          "blocks": [
            {
              "type": "table",
              "caption": "Guides along a spinning rod, from the reel",
              "columns": [
                "Group",
                "Job",
                "Typical guides"
              ],
              "rows": [
                [
                  "Reduction (choke) guides",
                  "Gather the spiral of line from the spool and narrow it",
                  "Large to medium rings on tall to medium frames"
                ],
                [
                  "Choke point",
                  "The guide where the line has become straight",
                  "In Fuji’s KR concept, the first running (belly) guide"
                ],
                [
                  "Running guides and tip",
                  "Carry the straight line along the bend",
                  "Small, low, light guides, often all one size"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "Fuji’s area-rod sheets show a typical KR set: three KL reduction guides of sizes 20, 10 and 5.5, then KB and KT running guides of size 4, matching a size 4 tip-top. The reduction guides change size and height at every position; the running guides do not."
            }
          ]
        },
        {
          "heading": "KR and the new guide concept",
          "blocks": [
            {
              "type": "p",
              "text": "In Fuji’s KR concept, the butt guide is a very tall frame placed where the reel’s centre line, running through the ring, touches the inside of the ring on the side nearest the blank, the first running guide sits roughly halfway between the butt guide and the tip-top, and the second and third reduction guides are spaced evenly along the straight line from the butt guide’s ring centre to the belly guide’s. Running guides and tip-top share one ring size. In the new guide concept, the final reduction guide sits near the point where the reel’s centre line crosses the rod, and the guides after it are as small and light as line resistance allows. What the KR concept guide system is covers the first in detail."
            }
          ]
        },
        {
          "heading": "Replacing one",
          "blocks": [
            {
              "type": "list",
              "items": [
                "A reduction guide has to match its position: ring size, frame height and model. A guide of the right ring size on a lower frame changes the line path.",
                "A running guide is easier to match, because the running guides are usually one size and frame. Match the guides either side by model as well as ring size: a KB and a KT of the same ring size can differ in frame height and foot, so compare the drawings.",
                "Record the code of every guide when the rod is built, so a replacement can be ordered exactly."
              ]
            },
            {
              "type": "p",
              "text": "The choke point is explained on its own page, the first guide on the stripper guide page, and replacement in can a damaged guide ring be replaced."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "what-is-the-kr-concept-guide-system",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "What the Fuji KR Concept guide system does",
      "summary": "Understand Fuji’s rapid-choke spinning layout, the roles of KL-H, KB and KT guides, and where to start a dry layout.",
      "aliases": [
        "What is the KR Concept guide system?",
        "the kr concept guide system"
      ],
      "tags": [
        "guides",
        "spacing"
      ],
      "source": "Fuji Kogyo, 2023 Reference Guide Specifications (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf) | Fuji Kogyo, Area spinning guide specifications (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf) | Fuji Kogyo, Titanium KB dimensional sheet (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_KB_titanium.pdf)",
      "related": [
        "where-should-the-stripper-guide-sit-on-a-spinning-rod",
        "how-should-i-measure-guide-positions",
        "what-is-static-guide-testing",
        "what-is-a-choke-point-in-spinning-guide-layouts"
      ],
      "sections": [
        {
          "heading": "Understand the Fuji layout",
          "blocks": [
            {
              "type": "p",
              "text": "KR Concept is one Fuji approach to taking coils from a spinning spool into a low running train. The layout uses frame height as part of that reduction. Fuji’s examples use tall KL-H guides in the reduction group, KB at the belly and KT among the runners."
            }
          ]
        },
        {
          "heading": "Fuji’s five steps",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s reference guide sets out the KR layout for spinning rods in five steps. Paraphrased from the Japanese:"
            },
            {
              "type": "steps",
              "items": [
                "Butt guide, the first choke guide. Choose the guides and how many, then fit the reel and extend its centre line forward until it meets the rod. Slide the butt guide along from the reel towards the tip; its position is where the reel’s centre line, running through the ring, touches the inside of the ring on the side nearest the blank.",
                "Belly guide. With the tip-top fitted temporarily, set the belly guide provisionally about halfway between the butt guide and the tip-top.",
                "Second and third choke guides. Space them evenly along a straight line from the centre of the butt guide ring to the centre of the belly guide ring. Fuji notes the line will not necessarily pass through their ring centres.",
                "Tip guides. Choose their ring size for the lure, line and action, and space them progressively closer towards the tip-top. In KR layouts the running guides and tip-top share one ring size.",
                "Balance. Bend the rod and check the line angle. If it looks unnatural, move the belly guide, then reposition the choke and tip guides to suit."
              ]
            },
            {
              "type": "figure",
              "src": "/assets/knowledge/kr-spinning-butt-guide.svg",
              "alt": "A spinning reel on a rod with its centre line extended forward. A tall butt guide slid along from the reel is positioned where that line, running through the ring, touches the inside of the ring on the side nearest the blank.",
              "caption": "Step 1: the butt guide goes where the reel’s centre line, running through the ring, touches the inside of the ring on the side nearest the blank.",
              "width": 720,
              "height": 400
            },
            {
              "type": "p",
              "text": "Fuji warns that a butt guide too close to the reel can cost distance and cause tangles, and one too far away can reduce casting control, rod power and hook-setting power. Too rapid a choke also costs distance, so the guide choice matters as much as the positions."
            }
          ]
        },
        {
          "heading": "How KR differs from the New Guide Concept",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s older New Guide Concept treats the line leaving a spinning spool as a cone that narrows to one choke point. Because the reel’s centre line slopes towards the rod at about 4°, it meets the rod some way up, and the choke guide goes near that point. KR uses several choke guides to straighten the line much sooner, with tall frames, so Fuji says the New Guide Concept’s method cannot be applied to it directly."
            }
          ]
        },
        {
          "heading": "Build from a matching reference",
          "blocks": [
            {
              "type": "p",
              "text": "Choose a Fuji reference for the actual rod and line setup. Dry fit the reduction group with the intended reel in its seat, then check the transition and running section as separate steps. The KR method is a named guide system with its own components and layout assumptions."
            }
          ]
        },
        {
          "heading": "Work through the reduction train on the bench",
          "blocks": [
            {
              "type": "p",
              "text": "A size number alone is not a layout. For a light spinning build, compare the selected guide models, ring sizes and frame heights with the fitted reel. Start with the appropriate Fuji guide layout reference and use its dimensions as a proposal, not a substitute for checking the rod."
            },
            {
              "type": "steps",
              "items": [
                "Fit the intended reel and mark the reference point used by the chart. Record the blank length and the reel seat position.",
                "Temporarily fit the reduction group and belly guide before laying out the running guides. Check the line path through all the rings, not just through the first one.",
                "Thread the actual braid and leader knot through the guides. Inspect the line path under a controlled bend and check knot passage before committing to wrapping.",
                "Record each guide model and its final distance from the tip. Keep the chart dimensions separate from the positions you settle on."
              ]
            },
            {
              "type": "p",
              "text": "A reel change, different frame height or bulkier leader knot is a reason to revisit the train. A drawn layout cannot establish an optimum casting setup by itself."
            }
          ]
        },
        {
          "heading": "Frame choice",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s KR examples use its own frames: tall KL-H in the choke group, KB at the belly and KT among the runners. If you want a double-foot frame for the first choke guide, compare Fuji MC and KW frames, then repeat step 1 with the frame you choose; a different frame height moves the position."
            }
          ]
        }
      ],
      "seoTitle": "Fuji KR Concept Guides: How the Layout Works | K-Labs Studio",
      "metaDescription": "Fuji’s KR Concept for spinning rods: the five-step layout from Fuji’s reference guide, finding the butt guide, how it differs from the New Guide Concept.",
      "published": "2026-11-28"
    },
    {
      "id": "where-should-the-stripper-guide-sit-on-a-spinning-rod",
      "category": "techniques",
      "status": "verified",
      "published": "2026-11-28",
      "updated": "2026-12-27",
      "title": "Where to place the stripper guide on a spinning rod",
      "seoTitle": "Spinning Rod Stripper Guide Placement | K-Labs Studio",
      "summary": "Set it from the reel’s line path: slide the butt guide forward until the reel’s centre line, running through the ring, meets its inner edge nearest the blank.",
      "metaDescription": "Place a spinning rod’s first guide from the reel’s line path, not a fixed distance: Fuji’s KR method step by step, NGC, braid, and a published cross-check.",
      "aliases": [
        "Where should the stripper guide sit on a spinning rod?",
        "the stripper guide sit on a spinning rod",
        "spinning rod first guide distance",
        "butt guide position spinning rod",
        "how far should the first guide be from the reel"
      ],
      "tags": [
        "guides",
        "spacing",
        "spinning",
        "kr concept"
      ],
      "source": "Fuji Kogyo: Reference guide specifications 2023, spinning NGC and KR Concept setting (https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf): p. 1 NGC text and PE note; p. 1 KR spinning butt-guide figure and its end-on ring inset (centre line touches the ring’s upper, blank-side inner edge); p. 2 KR steps 2–5 with the note that the choke line need not pass through each ring centre, and the size ≤12 downsizing example. Drawings read from the rendered PDF, not only extracted text | American Tackle: TiForged double-foot spinning guide kit spacing chart (https://www.americantackle.us/_files/ugd/8bdd64_871a674de70a463c885ee58f01551c87.pdf), via https://www.americantackle.us/guide-spacing. Checked 27 Dec 2026. Diagram: K-Labs schematic after Fuji’s method.",
      "related": [
        "what-is-the-kr-concept-guide-system",
        "what-is-a-choke-point-in-spinning-guide-layouts",
        "how-does-reel-size-influence-spinning-guide-placement",
        "what-is-static-guide-testing",
        "how-should-i-measure-guide-positions",
        "how-should-i-select-a-surf-rod-stripper-guide"
      ],
      "sections": [
        {
          "heading": "Why the reel sets the position",
          "blocks": [
            {
              "type": "p",
              "text": "No single distance suits every spinning rod. The right position depends on the reel’s height and spool, the butt guide’s frame height and the line, so Fuji’s KR Concept finds it by sighting the reel’s line path with the reel fitted. The rest of the guide train is then set from the butt guide, and the whole layout is checked with the guides taped before anything is wrapped."
            },
            {
              "type": "p",
              "text": "Line leaves a spinning spool in a widening spiral. Fuji notes that a spinning reel’s centre line slopes about 4° towards the rod, so the line path eventually meets the blank. The butt guide has to gather that spiral without slapping it against the blank or choking it too early."
            },
            {
              "type": "p",
              "text": "Fuji is clear about the cost of getting it wrong. A butt guide too close to the reel can lose distance and cause tangles on the cast. Too far away and you can lose casting control, rod power and hook-setting power. By the same geometry, a bigger reel holds its spool further from the blank, so its centre line reaches the butt guide’s ring further forward and the guide usually moves forward with it. See how reel size influences guide placement."
            }
          ]
        },
        {
          "heading": "Fuji KR Concept, step by step",
          "blocks": [
            {
              "type": "figure",
              "src": "/assets/knowledge/kr-spinning-butt-guide.svg",
              "alt": "Side view of a spinning rod with the reel and guides hanging below the blank. A dashed line extends the reel’s centre line forward and upwards to meet the blank. It runs through the butt guide’s ring and touches the inside of the ring at the edge nearest the blank. An end-on inset shows the same contact point.",
              "caption": "Slide the butt guide forward until the reel’s centre line, running through the ring, just touches the inside of the ring at its edge nearest the blank. Schematic after Fuji’s 2023 reference guide specifications (spinning KR, step 1, and its end-on detail).",
              "width": 720,
              "height": 400
            },
            {
              "type": "steps",
              "items": [
                "Fix the reel seat in its final position and fit the reel you will fish. Fuji makes the grip and reel seat the first step in its casting method because the reel-to-butt-guide distance matters most; the same applies here.",
                "Choose the guide models and the total number of guides first, keeping line resistance as low as practical.",
                "Extend the reel’s centre line straight forward until it meets the rod. A straightedge or taut thread held along the spool’s axis is a practical way to see it.",
                "Hold the butt guide (the first choke guide) on the blank close to the reel and slide it slowly towards the tip. Close to the reel the centre line runs through the lower part of the ring, or below it. Stop where the line, still running through the ring, just touches the inside of the ring at its edge nearest the blank, and mark that position.",
                "Fit the tip-top temporarily and set the belly guide roughly halfway between the butt guide and the tip-top. In Fuji’s KR layout the belly guide is the final choke point.",
                "Place the second and third choke guides evenly along the straight line joining the ring centres of the first choke guide and the belly guide. Fuji notes that this line will not necessarily pass through their own ring centres.",
                "Space the tip guides progressively closer together towards the tip-top. In KR layouts the tip guides and tip-top share one ring size.",
                "Check the bend and the line angle. If anything looks unnatural, move the belly guide, then reset the second and third choke guides and the tip guides from it."
              ]
            },
            {
              "type": "p",
              "text": "Fuji warns that choking the line too quickly costs distance and causes cast tangles, so the choke guides must suit the lure, line and action. For the background, see the Fuji KR Concept and what a choke point is."
            }
          ]
        },
        {
          "heading": "Fuji’s New Guide Concept",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s New Guide Concept (NGC) treats the spiral as an isosceles triangle with the spool as its base and the choke guide as its apex, placed near the point where the reel’s centre line crosses the rod. Guides on the reel side of that point are sized to fit the triangle; beyond it they are as small and light as possible without adding line resistance. Fuji gives two reasons the KR method differs: the KR butt guide is an ultra-high frame designed to avoid line slap, and the line enters at a steep angle, so the triangle method cannot be applied as it stands."
            }
          ]
        },
        {
          "heading": "Braid (PE): Fuji’s note on moving guides closer",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s NGC instructions include a note for PE braid. Because PE passes through guides with less resistance, Fuji says the guides may sit closer to the reel than with nylon or fluorocarbon on some rods, particularly rods that cast a reasonable weight and whose butt bends and recovers well. It sets conditions: keep the same number of guides at first and adjust the spacing, adding a guide at the light tip only if needed; move guides gradually, because shifting them towards the reel can upset the bend and risk breaking the rod; and expect that distance may even fall. Before fixing the positions, Fuji tells builders to tape the guides and make casting tests, at their own risk."
            }
          ]
        },
        {
          "heading": "A published cross-check",
          "blocks": [
            {
              "type": "p",
              "text": "Kit charts give a sanity check. American Tackle’s spacing chart for its TiForged double-foot spinning kit measures from the tip-top ring and assumes an up-locking reel seat. For a 7 ft rod with a 10 in rear grip, it puts the eighth guide, the one nearest the reel, 44 1/4 in from the tip-top ring. That is 84 − 44.25 = 39.75 in from the butt, or about 29.75 in (756 mm) ahead of the rear edge of the reel seat. That is a distance from the seat’s rear edge, not from the spool, which sits further forward on the reel."
            },
            {
              "type": "p",
              "text": "That chart is for a conventional kit, not a KR layout with a high-frame butt guide, and American Tackle says it may need adjusting for your blank. Use it to catch a measuring mistake, not to override the line path."
            }
          ]
        },
        {
          "heading": "Record the position",
          "blocks": [
            {
              "type": "p",
              "text": "Measure each ring centre from one datum and write down which one you used: the tip-top ring, as in American Tackle’s chart, or the butt. Record the reel model and spool size with the layout. A spacing copied without its datum, reel and guide model is not reproducible. See how to measure guide positions."
            }
          ]
        },
        {
          "heading": "Test before you wrap",
          "blocks": [
            {
              "type": "p",
              "text": "Start with static guide testing: with the tip-top secured, bend the blank with a separate loading line, run a lightly tensioned line from the reel through the taped guides, and check that it stays clear of the blank and turns evenly at each guide. Unload before moving anything. If you then test-cast before wrapping, as Fuji instructs when moving guides closer for PE, keep within these limits."
            },
            {
              "type": "caution",
              "text": "Test-cast only when the handle is fully cured, the tip-top is secured, every guide is taped firmly at both ends of each foot, and the casting weight is hookless and within the blank’s rating. Make gentle lobs, not full-power casts, in an open space clear of people and overhead power lines (carbon fibre conducts electricity), and wear eye protection. Stop as soon as any guide moves."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: reference guide specifications, 2023 (PDF, Japanese)"
            },
            {
              "type": "p",
              "text": "American Tackle: TiForged double-foot spinning kit spacing (PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. The diagram is a K-Labs schematic of Fuji’s published method, not a Fuji drawing. K-Labs is not affiliated with Fuji or American Tackle."
            }
          ]
        }
      ]
    },
    {
      "id": "how-should-i-select-a-surf-rod-stripper-guide",
      "category": "components",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Choosing a surf-rod stripper guide",
      "seoTitle": "How to Choose a Surf Rod Stripper Guide | K-Labs Studio",
      "summary": "Size it for the spool and the leader knot, on a frame tall enough for the reel. Fuji’s surf sets start at ring 20 to 30, or 40 for sport casting.",
      "metaDescription": "Choosing a stripper guide for a surf rod: ring size for the spool and shock-leader knot, frame height and style, Fuji’s published surf specs, and how to check.",
      "aliases": [
        "How should I select a surf-rod stripper guide?",
        "select a surf-rod stripper guide",
        "surf rod butt guide size",
        "surf rod first guide",
        "stripper guide for surfcasting"
      ],
      "tags": [
        "guides",
        "surf",
        "casting",
        "reel"
      ],
      "source": "Fuji: surf and sport-casting reference specifications 2023 (PDF) | Fuji: 2023 reference guide specifications, spinning procedure. Checked 27 Dec 2026.",
      "related": [
        "where-should-the-stripper-guide-sit-on-a-spinning-rod",
        "how-do-i-select-guides-for-braid-and-leader-knots",
        "how-does-reel-size-influence-spinning-guide-placement",
        "what-is-the-difference-between-spinning-and-casting-guide-trains"
      ],
      "sections": [
        {
          "heading": "What sets the stripper on a surf rod",
          "blocks": [
            {
              "type": "p",
              "text": "A surf rod’s stripper has three jobs: accept the wide coils from a large spinning spool, start reducing them without slapping the blank, and pass a shock-leader knot without a catch. Ring size, frame height and frame style each follow from those jobs, so decide them in that order and check them on the taped rod with the reel you will fish."
            }
          ]
        },
        {
          "heading": "What Fuji publishes for surf rods",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji’s 2023 surf and sport-casting reference sheets (in Japanese) list example guide sets for surf rods of about 2.0 to 4.25 m. Most examples have seven guides including the tip-top. The first ring ranges from a 20 on the lighter tournament sets to 25 or 30 on the power-class sets, and 40 on the sport-casting sets, with the frame types named for each."
            },
            {
              "type": "table",
              "caption": "First-guide sizes in Fuji’s 2023 surf reference sets (examples, not prescriptions)",
              "columns": [
                "Fuji set class",
                "First ring in the examples",
                "Guides, including the tip-top"
              ],
              "rows": [
                [
                  "Tournament, light and medium-light",
                  "20",
                  "7"
                ],
                [
                  "Tournament, power class",
                  "25 or 30",
                  "7"
                ],
                [
                  "Sport casting",
                  "40",
                  "6"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "These are Fuji’s starting points for its own frames and its typical rods. They are not a rule that every surf rod needs a 30 ring. A lighter rod with a smaller reel, fished with a lighter leader, can work well with a smaller first guide; a big reel and heavy shock leader may need the larger sizes."
            }
          ]
        },
        {
          "heading": "Ring size: the spool and the knot",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Fit the reel in the seat and look at the spool lip. A very small first ring on a large spool chokes the coils too early.",
                "Tie the actual shock-leader knot and pull it through the taped guides by hand. If it catches, find which guide catches before you buy a larger stripper; often it is a running guide or the tip, not the first one.",
                "Note the ring material. Fuji’s sheets give SiC and Torzite versions of many sets, and its Torzite downsizing examples replace SiC rings of size 12 and under with Torzite one size smaller."
              ]
            }
          ]
        },
        {
          "heading": "Frame height and style",
          "blocks": [
            {
              "type": "p",
              "text": "The frame lifts the ring to the height the line approaches from. With a large spinning spool, a frame that is too low pulls the line down against the edge of the ring. Fuji’s spinning procedure finds the first guide by sliding it along the blank until the reel’s centre line, running through the ring, touches the inside of the ring on the side nearest the blank. Because that centre line slopes towards the blank, a taller frame meets it sooner, so a taller frame sits closer to the reel, not farther away."
            },
            {
              "type": "table",
              "caption": "Illustrative geometry: where a sloping reel centre line meets the ring",
              "columns": [
                "Spool centre above blank, H",
                "Slope of the centre line",
                "Ring’s near inside edge above blank, h",
                "Distance from the spool, (H − h) ÷ tan of the slope"
              ],
              "rows": [
                [
                  "60 mm",
                  "4°",
                  "20 mm",
                  "About 572 mm"
                ],
                [
                  "60 mm",
                  "4°",
                  "30 mm, a taller frame",
                  "About 429 mm, closer to the reel"
                ]
              ]
            },
            {
              "type": "p",
              "text": "The figures are illustrative, but the direction holds: raise the ring’s near edge and the meeting point moves towards the reel. A larger ring on the same frame changes h too, because its near edge sits closer to the blank. Sight the actual inside edge on your guide rather than working from a catalogue height, and do not place the guide where the centre line would meet the blank itself."
            },
            {
              "type": "p",
              "text": "Fuji’s surf sheets name the frame for each position, so take the frame and ring from the same set rather than pairing a chart ring size with a different frame of another height."
            }
          ]
        },
        {
          "heading": "Check it on the taped rod",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Tape the first guide and the reduction guides at their chart starting positions.",
                "Pull line off the reel by hand and watch it enter the first ring: the coils should enter cleanly, without the line rubbing the ring edge on one side.",
                "Pull the leader knot through by hand, both ways.",
                "Do a static check, unloading before any adjustment. Line slap shows only in casts; if the line is crowded at the first ring by hand, adjust the first guide in small steps before wrapping."
              ]
            },
            {
              "type": "p",
              "text": "The static check, as set out in the complete guide’s layout chapter, uses two lines. With the tip-top secured and the guides taped, a loading line tied to the tip bends the blank under a slow, controlled pull, and a second line runs from the reel through every guide with just enough tension to show its path. That path line is always straight between guides, so a straight span is not a fault. Look for the line touching the blank, passing so close that a little more bend would make contact, or turning much more sharply at one guide than at its neighbours. Unload the blank completely before moving anything. The check shows the loaded line path only: it cannot show how coils behave in a cast, how load is shared between guides, or how the rod rolls in the hand."
            },
            {
              "type": "caution",
              "text": "Cast only once the finish and adhesives have fully cured to the product label, every guide is wrapped and the tip-top is secure. Use a hookless practice weight within the rod’s rating, start with gentle casts, and wear eye protection. Choose an open area clear of people, with no overhead power lines in any direction you might cast: carbon fibre conducts electricity. Fuji’s taped test-cast before wrapping belongs to its method for moving guides closer to the reel for PE line; the stripper guide page sets out when it applies and its limits."
            },
            {
              "type": "p",
              "text": "The stripper guide page covers the placement procedure in detail, and how to select guides for braid and leader knots covers knot clearance through the running guides."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Fuji: surf and sport-casting reference specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Fuji: reference guide specifications 2023 (Japanese, PDF)"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026. Fuji part numbers are given as published; ring sizes are nominal ring numbers."
            }
          ]
        }
      ],
      "published": "2026-11-28"
    },
    {
      "id": "how-do-i-convert-circumference-to-diameter",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How to convert between diameter and circumference",
      "summary": "Circumference is diameter multiplied by pi, and diameter is circumference divided by pi. Worked examples, rounding, and shapes that are not round.",
      "aliases": [
        "How do I convert circumference to diameter",
        "convert circumference to diameter",
        "How to convert circumference to diameter",
        "How do I calculate circumference from diameter",
        "calculate circumference from diameter",
        "How to calculate circumference from diameter"
      ],
      "tags": [
        "diameter",
        "circumference",
        "pi",
        "measurement",
        "calculator",
        "blank",
        "grip"
      ],
      "source": "Mathematics: pi is the ratio of a circle's circumference to its diameter. The worked examples are recalculated by K-Labs automated tests.",
      "related": [
        "how-should-i-record-measurements-in-millimetres-and-inches",
        "why-do-calculations-differ-from-measurements-on-the-rod",
        "how-do-i-verify-a-printed-wrap-template-is-to-scale"
      ],
      "sections": [
        {
          "heading": "The formulas",
          "blocks": [
            {
              "type": "p",
              "text": "Pi (π) is the ratio of any circle's circumference to its diameter, about 3.14159. So:"
            },
            {
              "type": "list",
              "items": [
                "Circumference = π × diameter",
                "Diameter = circumference ÷ π"
              ]
            },
            {
              "type": "p",
              "text": "Use the same unit for both. The answer is in the unit you measured in: millimetres in, millimetres out."
            }
          ]
        },
        {
          "heading": "Worked examples",
          "blocks": [
            {
              "type": "list",
              "items": [
                "A blank 12.0 mm in diameter: 12.0 × π = 37.70 mm around.",
                "A grip that measures 100 mm around: 100 ÷ π = 31.83 mm in diameter.",
                "A blank of 0.500 in diameter: 0.500 × π = 1.571 in around."
              ]
            }
          ]
        },
        {
          "heading": "Rounding",
          "blocks": [
            {
              "type": "p",
              "text": "Keep π to at least 3.1416 and round only the final answer. Using 3.14 puts every result about 0.05% out, which is 0.02 mm on the circumference of a 12 mm blank."
            }
          ]
        },
        {
          "heading": "Shapes that are not round",
          "blocks": [
            {
              "type": "p",
              "text": "The formulas describe circles only. For an oval or irregular section, circumference ÷ π gives the diameter of a circle with the same distance around, not the section's actual width in any direction."
            },
            {
              "type": "p",
              "text": "This matters for rigid parts. A slightly oval section 12.4 mm across one way and 11.8 mm the other is about 38.02 mm around, and 38.02 ÷ π = 12.10 mm. A winding check with a 12.2 mm bore looks as if it will fit, but it will not pass the 12.4 mm width. For a rigid part, measure the widest direction with callipers; see measuring a blank’s diameter."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Workshop → Diameter & Circumference converts either way: enter one value and Studio calculates the other, in the measurement units chosen in Settings."
            }
          ]
        }
      ],
      "seoTitle": "Diameter to Circumference: Formula and Examples | K-Labs Studio",
      "metaDescription": "Convert between diameter and circumference: the formulas, worked examples, rounding, and why an oval blank can pass the maths but not a rigid part.",
      "published": "2026-11-27"
    },
    {
      "id": "how-should-i-record-measurements-in-millimetres-and-inches",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Recording rod measurements in millimetres and inches",
      "summary": "One inch is exactly 25.4 mm. Label every figure with its unit and the point it is measured from, and convert from the original measurement.",
      "aliases": [
        "How should I record measurements in millimetres and inches",
        "convert inches to millimetres",
        "convert millimetres to inches",
        "inches to mm",
        "mm to inches",
        "How do I prevent inconsistent measurements across a build",
        "inconsistent measurements"
      ],
      "tags": [
        "measurement",
        "units",
        "millimetres",
        "inches",
        "conversion",
        "reference point"
      ],
      "source": "NIST, \"SI Units – Length\": the inch is exactly equivalent to 25.4 mm, effective 1 July 1959. The worked figures are recalculated by K-Labs automated tests; the Studio statements are checked against Studio itself.",
      "related": [
        "how-do-i-convert-circumference-to-diameter",
        "how-should-i-measure-guide-positions",
        "why-do-calculations-differ-from-measurements-on-the-rod"
      ],
      "sections": [
        {
          "heading": "The exact conversion",
          "blocks": [
            {
              "type": "p",
              "text": "Since 1959 the inch has been defined as exactly 25.4 mm, so converting between the two is exact arithmetic:"
            },
            {
              "type": "list",
              "items": [
                "Millimetres = inches × 25.4",
                "Inches = millimetres ÷ 25.4"
              ]
            }
          ]
        },
        {
          "heading": "Worked examples",
          "blocks": [
            {
              "type": "list",
              "items": [
                "A 7 ft rod is 84 in: 84 × 25.4 = 2133.6 mm.",
                "A 300 mm grip: 300 ÷ 25.4 = 11.811 in.",
                "Fractions convert exactly too: 1/8 in = 0.125 in = 3.175 mm, and 5/16 in = 0.3125 in = 7.9375 mm."
              ]
            }
          ]
        },
        {
          "heading": "Convert once, from the original",
          "blocks": [
            {
              "type": "p",
              "text": "Rounding before converting adds error. 300 mm rounded to 11.8 in converts back to 299.72 mm, 0.28 mm short. Keep the figure you measured and convert from that, rounding only the result. Keep the unrounded datum and positions on the build sheet until you mark the blank, so rounding is applied once, at the end."
            }
          ]
        },
        {
          "heading": "Fractions round",
          "blocks": [
            {
              "type": "p",
              "text": "A fraction is a rounding too. 300 mm is 11.811 in. To the nearest 1/16 in that is 11 13/16 in, which is 300.04 mm. To the nearest 1/8 in it is 11 3/4 in, which is 298.45 mm, 1.55 mm short. Record which fraction you rounded to, or keep the decimal."
            }
          ]
        },
        {
          "heading": "Label the unit and the reference point",
          "blocks": [
            {
              "type": "p",
              "text": "A length means nothing without the point it is measured from. On a 2133.6 mm rod, a position 300 mm from the tip is 1833.6 mm from the butt. Write the unit, the end it is measured from, and whether a fraction or a decimal was used beside every figure."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Settings → Measurement Units offers Metric (mm), Decimal Inches and Fractional Inches. Guide Setup lists guide positions from the tip; a build's reel seat position is recorded from the butt."
            }
          ]
        }
      ],
      "seoTitle": "Rod Measurements in Millimetres and Inches | K-Labs Studio",
      "metaDescription": "Recording rod measurements in mm and inches: the exact 25.4 conversion, worked examples, rounding to fractions, and labelling the reference point.",
      "published": "2026-11-27"
    },
    {
      "id": "how-should-i-measure-guide-positions",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How to measure guide positions and spacing",
      "summary": "Measure every guide from the same end of the rod to the same point on each guide. Spacing is then the difference between neighbouring positions.",
      "aliases": [
        "How should I measure guide positions",
        "What does effective guide spacing mean",
        "guide spacing",
        "measure guide spacing",
        "guide positions from the tip",
        "effective guide spacing"
      ],
      "tags": [
        "guides",
        "guide spacing",
        "layout",
        "measurement",
        "reference point"
      ],
      "source": "Arithmetic on positions measured from one end of the rod. The worked figures are recalculated by K-Labs automated tests; the Studio statement is checked against Studio itself.",
      "related": [
        "how-should-i-record-measurements-in-millimetres-and-inches",
        "why-do-calculations-differ-from-measurements-on-the-rod"
      ],
      "sections": [
        {
          "heading": "Position and spacing",
          "blocks": [
            {
              "type": "p",
              "text": "A guide's position is its distance from one fixed end of the rod. The spacing between two guides is the difference between their positions. For guides at 110, 235 and 380 mm from the tip:"
            },
            {
              "type": "list",
              "items": [
                "Tip to guide 1: 110 mm",
                "Guide 1 to guide 2: 235 − 110 = 125 mm",
                "Guide 2 to guide 3: 380 − 235 = 145 mm"
              ]
            }
          ]
        },
        {
          "heading": "Use the same point on every guide",
          "blocks": [
            {
              "type": "p",
              "text": "Measure to the same feature on every guide, such as the ring centre. If one guide is measured to its foot instead, both spacings next to it are wrong by the distance from foot to ring centre: one too long, the other too short."
            },
            {
              "type": "figure",
              "src": "/assets/knowledge/guide-measuring-point.svg",
              "alt": "Three guides at 110, 235 and 380 mm from the tip. Guide 2 is measured to its foot end, 7 mm further, so its spacings read 132 and 138 mm instead of 125 and 145 mm.",
              "caption": "Measured to its foot, guide 2 makes one spacing 7 mm too long and the next 7 mm too short.",
              "width": 720,
              "height": 340
            }
          ]
        },
        {
          "heading": "From the tip or from the butt",
          "blocks": [
            {
              "type": "p",
              "text": "The two are linked by the rod's length: distance from the butt = rod length − distance from the tip. On a 2100 mm rod, a guide 380 mm from the tip is 1720 mm from the butt. Spacings come out the same either way, but a list that mixes the two does not add up."
            }
          ]
        },
        {
          "heading": "Comparing two layouts",
          "blocks": [
            {
              "type": "p",
              "text": "Before comparing guide tables from different sources, check that both measure from the same end, to the same point on each guide, in the same unit. Otherwise one rod can look like two different layouts."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "Workshop → Guide Setup lists each guide's position measured from the tip, in the measurement units chosen in Settings."
            },
            {
              "type": "p",
              "text": "For a worked spinning layout, see guide spacing on a spinning rod. You can try Guide Setup with sample figures in the Studio demonstration."
            },
            {
              "type": "p",
              "text": "For the full step-by-step procedure, see chapter 7 of the complete guide: lay out, align and load-test the guide train."
            }
          ]
        }
      ],
      "seoTitle": "How to Measure Rod Guide Positions and Spacing | K-Labs Studio",
      "metaDescription": "Measuring rod guide positions: one reference end, one point on every guide, the foot-versus-ring-centre error shown, and tip-to-butt conversion.",
      "published": "2026-11-27"
    },
    {
      "id": "how-do-i-verify-a-printed-wrap-template-is-to-scale",
      "category": "techniques",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How to check a printed wrap template is to scale",
      "summary": "For a full-circumference template, compare its printed width with the stated circumference. For a diamond marking guide, measure along a mark column.",
      "aliases": [
        "How do I verify a printed wrap template is to scale",
        "print template at 100%",
        "printed template wrong size",
        "wrap template scale",
        "actual size printing"
      ],
      "tags": [
        "thread wrap",
        "template",
        "printing",
        "scale",
        "circumference",
        "Thread Design Studio"
      ],
      "source": "Arithmetic: a full-size wrap template is one circumference wide. The worked figures are recalculated by K-Labs automated tests; the Thread Design Studio statements are checked against Studio itself.",
      "related": [
        "how-do-i-convert-circumference-to-diameter"
      ],
      "sections": [
        {
          "heading": "Why the width matters",
          "blocks": [
            {
              "type": "p",
              "text": "A full-circumference wrapping template is drawn one circumference wide. Print scaling changes the dimensions of that pattern. A diamond marking guide is a different layout, with two columns of axial marks. Its page width does not represent the rod circumference."
            }
          ]
        },
        {
          "heading": "The check",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Print with page scaling turned off (actual size, or 100%).",
                "On a full-circumference template, measure the outlined pattern width with a ruler.",
                "Compare that width with the printed circumference, allowing for rounding on the label."
              ]
            }
          ]
        },
        {
          "heading": "Working out the scale",
          "blocks": [
            {
              "type": "p",
              "text": "Scale = measured width ÷ stated circumference × 100. A template stating 37.7 mm that measures 35.8 mm is approximately 95% of actual size. Do not mark or wrap from a print that fails the check. Reprint with scaling turned off rather than correcting by hand, and check the new print the same way."
            }
          ]
        },
        {
          "heading": "Grip wrap templates use a check line",
          "blocks": [
            {
              "type": "p",
              "text": "The Grip Wrap cut template is a different print. It shows the cut shape for the tape ends, not one circumference of the grip, so its width cannot be checked against the circumference. Instead it carries a 50 mm check line marked “measure this after printing”. If that line does not measure 50 mm, set that print aside, fix the printer scaling and print again before cutting any tape."
            },
            {
              "type": "p",
              "text": "You can try both templates with sample figures in the Studio demonstration."
            }
          ]
        },
        {
          "heading": "In Studio",
          "blocks": [
            {
              "type": "p",
              "text": "The grid wrapping template in Thread Design Studio prints the rod diameter, circumference and mark spacing. Its outlined pattern is one circumference wide. On the diamond marking guide, compare the distance between two consecutive marks in the same column with the printed crossing spacing. Use actual size for both."
            }
          ]
        }
      ],
      "seoTitle": "How to Check a Printed Wrap Template Is to Scale | K-Labs Studio",
      "metaDescription": "Check a printed rod wrap template: measure a full-circumference pattern’s width, work out the scale, and use the grip template’s 50 mm check line.",
      "published": "2026-11-27"
    },
    {
      "id": "why-do-calculations-differ-from-measurements-on-the-rod",
      "category": "troubleshooting",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Why calculated and measured figures differ",
      "summary": "Rounded inputs, mixed units and different reference points make a correct calculation disagree with the rod. Check each before doubting the formula.",
      "aliases": [
        "Why do calculations differ from measurements on the rod",
        "calculation does not match measurement",
        "calculator wrong",
        "measurement mismatch"
      ],
      "tags": [
        "measurement",
        "calculator",
        "rounding",
        "units",
        "reference point",
        "calculator wrong"
      ],
      "source": "Arithmetic. The worked figures are recalculated by K-Labs automated tests.",
      "related": [
        "how-should-i-record-measurements-in-millimetres-and-inches",
        "how-should-i-measure-guide-positions",
        "how-do-i-convert-circumference-to-diameter"
      ],
      "sections": [
        {
          "heading": "Inputs that are slightly off",
          "blocks": [
            {
              "type": "p",
              "text": "A calculation is only as close as its inputs. A blank measured as 12.0 mm that is really 12.1 mm gives a circumference of 37.70 mm instead of 38.01 mm: 0.31 mm short."
            },
            {
              "type": "p",
              "text": "The fix is a better input; see measuring a blank’s diameter."
            }
          ]
        },
        {
          "heading": "Mixed units",
          "blocks": [
            {
              "type": "p",
              "text": "A figure in inches read as millimetres is 25.4 times too small: 12 in is 304.8 mm, not 12 mm. Errors this large usually mean a unit mix-up."
            }
          ]
        },
        {
          "heading": "Different reference points",
          "blocks": [
            {
              "type": "p",
              "text": "Distances measured from opposite ends are complements: distance from the butt = rod length − distance from the tip. On a 2100 mm rod, guides 380 mm and 500 mm from the tip are 1720 mm and 1600 mm from the butt. Convert each position before comparing. A constant difference instead suggests checking for a displaced zero or a consistently different measurement point."
            }
          ]
        },
        {
          "heading": "Offset or scale?",
          "blocks": [
            {
              "type": "p",
              "text": "Compare the errors at several points. A constant offset is the same everywhere; a scale error grows with distance."
            },
            {
              "type": "table",
              "caption": "Two kinds of error, illustrative figures",
              "columns": [
                "Planned position from the tip",
                "Tape hooked 5 mm short (offset)",
                "Template printed at 98% (scale)"
              ],
              "rows": [
                [
                  "100 mm",
                  "reads 105 mm",
                  "reads 98 mm"
                ],
                [
                  "500 mm",
                  "reads 505 mm",
                  "reads 490 mm"
                ],
                [
                  "1000 mm",
                  "reads 1005 mm",
                  "reads 980 mm"
                ]
              ],
              "layout": "stack"
            },
            {
              "type": "p",
              "text": "An offset cancels when you subtract one station from the next, so every spacing comes out right. Every position measured from the tip is still out by the offset, though, so a guide marked from that origin sits in the wrong place. Check the zero or the start point. A scale error makes every spacing wrong by the same percentage, so check the printer scaling or the tape."
            }
          ]
        },
        {
          "heading": "Check in this order",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Confirm both figures are in the same unit.",
                "Confirm both are measured from the same end and to the same point.",
                "Re-measure the inputs, then recalculate from the new figures."
              ]
            }
          ]
        }
      ],
      "seoTitle": "Why Rod Calculations Differ From Measurements | K-Labs Studio",
      "metaDescription": "Why a correct rod calculation can disagree with the rod: input error, mixed units, reference points, and telling a constant offset from a scale error.",
      "published": "2026-11-27"
    },
    {
      "id": "how-should-i-compare-component-cost-and-selling-price",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "Margin and markup: what is the difference?",
      "summary": "Markup is profit as a share of the cost; margin is profit as a share of the selling price. The same sale gives two different percentages.",
      "aliases": [
        "How should I compare component cost and selling price",
        "margin vs markup",
        "markup vs margin",
        "markup percentage",
        "margin percentage",
        "price for a target margin"
      ],
      "tags": [
        "pricing",
        "margin",
        "markup",
        "profit",
        "cost",
        "tax"
      ],
      "source": "Arithmetic. The worked figures are recalculated by K-Labs automated tests.",
      "related": [
        "how-to-price-a-custom-fishing-rod"
      ],
      "sections": [
        {
          "heading": "The formulas",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Profit = selling price − cost",
                "Markup = profit ÷ cost × 100",
                "Margin = profit ÷ selling price × 100"
              ]
            }
          ]
        },
        {
          "heading": "Worked example",
          "blocks": [
            {
              "type": "p",
              "text": "A component bought for $40 and sold for $60 makes $20 profit. That is a 50% markup but a 33.3% margin."
            }
          ]
        },
        {
          "heading": "Converting between them",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Margin = markup ÷ (100 + markup) × 100",
                "Markup = margin ÷ (100 − margin) × 100"
              ]
            },
            {
              "type": "p",
              "text": "A 50% markup is a 33.3% margin, and a 50% margin needs a 100% markup."
            }
          ]
        },
        {
          "heading": "Pricing for a target margin",
          "blocks": [
            {
              "type": "p",
              "text": "Selling price = cost ÷ (1 − margin ÷ 100). For a 40% margin on a $40 cost: $40 ÷ 0.6 = $66.67."
            }
          ]
        },
        {
          "heading": "Edge cases",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Price equal to cost: profit is zero, so both are 0%.",
                "Price below cost: both are negative, a loss.",
                "Zero cost, positive price: margin is exactly 100%; markup cannot be calculated, because it divides by a zero cost.",
                "With any positive cost, margin stays below 100%. Markup has no upper limit.",
                "Zero price: margin cannot be calculated, because it divides by a zero price."
              ]
            }
          ]
        },
        {
          "heading": "Leave tax out of both figures",
          "blocks": [
            {
              "type": "p",
              "text": "Compare like with like. If the selling price includes a sales tax such as GST, take the tax out before working out margin or markup: at a 15% rate, a $69.00 tax-inclusive price is $60.00 before tax."
            }
          ]
        }
      ],
      "seoTitle": "Margin and Markup: Component Cost vs Selling Price | K-Labs Studio",
      "metaDescription": "Compare component cost and selling price: margin and markup formulas, a worked example, converting between them, edge cases and taking GST out first.",
      "published": "2026-11-27"
    },
    // Verified 29 Nov 2026 (SEO guide 1): every figure is recalculated by tests/knowledge-articles.test.cjs.
    {
      "id": "how-to-price-a-custom-fishing-rod",
      "category": "faqs",
      "status": "verified",
      "updated": "2026-12-27",
      "title": "How to Price a Custom Fishing Rod — Costs, Labour & Your Return",
      "summary": "Price a custom rod from its parts list: count every component, set a selling price, then check Your Return and what it pays you per hour.",
      "aliases": [
        "how to price a custom rod",
        "how much to charge for a custom fishing rod",
        "custom rod pricing",
        "rod building pricing",
        "pricing a rod build",
        "what should I charge for a custom rod",
        "rod builder hourly rate",
        "starting a rod building business"
      ],
      "tags": [
        "pricing",
        "cost",
        "labour",
        "return",
        "profit",
        "deposit",
        "quote",
        "business",
        "what should i charge"
      ],
      "source": "Rod-building practice and arithmetic. Every worked figure is recalculated by K-Labs automated tests; statements about Studio are checked against Studio's code. | Inland Revenue: registering for GST (https://www.ird.govt.nz/gst/registering-for-gst). Checked 27 Dec 2026.",
      "related": [
        "how-should-i-compare-component-cost-and-selling-price",
        "what-information-should-i-collect-before-quoting-a-custom-rod",
        "how-should-i-record-a-customer-deposit",
        "what-is-the-difference-between-a-quote-and-a-completed-build-record"
      ],
      "sections": [
        {
          "heading": "Start with what the rod costs you",
          "blocks": [
            {
              "type": "p",
              "text": "Every price starts from the parts list. Write down each component the rod needs, how many of it, and what you paid for one. A guide train is not one line: a stripper, six or seven running guides and a tip top are separate parts at separate prices, and the count changes with the blank length and the guide layout you choose."
            },
            {
              "type": "p",
              "text": "Use what you actually paid, including any freight you paid to get the parts to your bench. If you bought a pack of ten guides and the rod uses seven, cost the seven. That total is your direct cost: what this one rod consumed."
            }
          ]
        },
        {
          "heading": "The parts beginners forget",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Thread, finish and epoxy. A rod uses only part of a spool or a kit, but those parts run out and need buying again. Give each rod a fair share.",
                "The small hardware: winding check, hook keeper, butt cap or gimbal, trim rings.",
                "Spares and mistakes: the guide foot you ground too far, the cork ring with a pit you had to replace.",
                "Inbound freight on parts ordered for this customer."
              ]
            }
          ]
        },
        {
          "heading": "Set a selling price you can stand behind",
          "blocks": [
            {
              "type": "p",
              "text": "There is no formula that hands you the right price. Look at what comparable custom rods sell for in your area, how long your builds really take, and what this customer is asking for. A plain spinning rod and a rod with a cross wrap, custom decals and a split grip are not the same job, even on the same blank."
            },
            {
              "type": "p",
              "text": "Price the rod itself, before any delivery and before any sales tax. That figure is the one you control; delivery and tax are added to it, not hidden inside it."
            }
          ]
        },
        {
          "heading": "Your Return: the figure to watch",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Your Return = selling price (before tax) − direct component cost"
              ]
            },
            {
              "type": "p",
              "text": "Your Return is what the rod leaves you to pay for your time, your workshop and your tax. It is a simple number, and that is its strength: you can see straight away whether a price leaves enough behind. If you want the same result as a percentage, the guide Margin and markup: what is the difference? explains both and why they never match."
            }
          ]
        },
        {
          "heading": "What it pays you per hour",
          "blocks": [
            {
              "type": "p",
              "text": "This is where the labour in the title comes in. Rather than charging labour as a separate line, divide Your Return by the hours the rod took. That gives you an effective hourly return, and it is the honest test of a price."
            },
            {
              "type": "list",
              "items": [
                "Effective hourly return = Your Return ÷ build hours"
              ]
            },
            {
              "type": "p",
              "text": "Count all the hours you are at the bench or on the job: talking the customer through options, ordering parts, fitting the grip and seat, spacing and static-testing the guides, wrapping, each coat of finish, and the final check. Curing time does not count, but the visits to turn the rod and mix finish do. Time a few builds and price from the real figures, not your estimate."
            }
          ]
        },
        {
          "heading": "Why your return is not your profit",
          "blocks": [
            {
              "type": "p",
              "text": "Your Return comes before overheads and before income tax. Overheads are the costs that do not belong to one rod: the wrapper and dryer, tools, power, insurance, your website, fuel to the courier depot. Divide what they cost you in a year by the rods you build in a year and take that share off every rod."
            },
            {
              "type": "p",
              "text": "Then income tax applies to what remains, at whatever rate applies to you. Keep this separate in your head: a price that looks healthy as a return can be thin once a year of overheads is spread across it."
            }
          ]
        },
        {
          "heading": "Delivery is a separate charge",
          "blocks": [
            {
              "type": "p",
              "text": "Freight and packaging are not part of the rod. Quote them as their own line so the customer sees them, and so a long-distance customer does not quietly eat into your return. A customer who collects pays nothing for delivery."
            }
          ]
        },
        {
          "heading": "Tax, only if it applies to you",
          "blocks": [
            {
              "type": "p",
              "text": "If you are registered for a sales tax such as GST, it is added on top of your price and passed on; it is never part of Your Return. If you are not registered, you do not charge it. Whether you need to register depends on where you are and what you earn, so check your own tax authority's rules rather than guessing."
            },
            {
              "type": "p",
              "text": "In New Zealand, Inland Revenue says you must register for GST if your turnover was at least $60,000 in the last 12 months or is expected to be in the next 12, or if you add GST to your prices. Other countries set their own rules and rates."
            }
          ]
        },
        {
          "heading": "Check the change before you approve it",
          "blocks": [
            {
              "type": "p",
              "text": "The figures below are illustrative, not K-Labs price lists or customer records. Suppose the $328 spinning build gains a $35 hardware upgrade and another hour of bench time. At the original $650 price, direct cost becomes $363 and return falls to $287 over 10 hours: $28.70 per hour before overheads. Keeping the original $322 return would require $685, but that still pays less per hour than the original build. To keep the same hourly return as the nine-hour build, the revised quote would be $363 + ($322 ÷ 9 × 10), or $720.78."
            },
            {
              "type": "p",
              "text": "Put the original and revised specifications side by side before ordering. Confirm the new price with the customer and keep the agreed version."
            }
          ]
        },
        {
          "heading": "Worked example 1: a two-piece light spinning rod",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Blank: $165.00",
                "Reel seat: $38.00",
                "Cork rear and fore grips: $32.00",
                "Stripper guide: 1 × $14.50 = $14.50",
                "Running guides: 7 × $7.20 = $50.40",
                "Tip top: $9.80",
                "Winding check: $3.50",
                "Hook keeper: $2.80",
                "Thread, finish and epoxy share: $12.00",
                "Direct cost: $328.00"
              ]
            },
            {
              "type": "p",
              "text": "Priced at $650.00 before tax, Your Return is $650.00 − $328.00 = $322.00. The build took 9 hours, so the effective hourly return is $322.00 ÷ 9 = $35.78. As percentages, that is a 49.5% margin and a 98.2% markup."
            }
          ]
        },
        {
          "heading": "Worked example 2: a surf rod priced too low",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Blank: $240.00",
                "Reel seat: $45.00",
                "EVA grips: $28.00",
                "Stripper guide: $22.00",
                "Second guide: $14.00",
                "Running guides: 6 × $8.50 = $51.00",
                "Tip top: $12.00",
                "Gimbal butt cap: $18.00",
                "Winding check: $4.00",
                "Thread, finish and epoxy share: $15.00",
                "Direct cost: $449.00"
              ]
            },
            {
              "type": "p",
              "text": "A first-time builder prices it at $600.00 because that sounds like a lot for a rod. Your Return is $600.00 − $449.00 = $151.00, and over 11 hours that is $151.00 ÷ 11 = $13.73 an hour, before overheads. At $780.00 the return is $331.00, or $30.09 an hour. The bigger rod needs the bigger price simply because more money has gone into its parts."
            }
          ]
        },
        {
          "heading": "Worked example 3: pricing from a target",
          "blocks": [
            {
              "type": "p",
              "text": "You can work backwards from the return you want. For the spinning rod above, a target return of $360.00 gives a price of $328.00 + $360.00 = $688.00. For the surf rod, a 45% target margin gives $449.00 ÷ (1 − 0.45) = $816.36, which leaves a return of $367.36."
            }
          ]
        },
        {
          "heading": "Worked example 4: overheads, tax, delivery and a deposit",
          "blocks": [
            {
              "type": "p",
              "text": "Say your overheads come to $2,400 a year and you build 40 rods: that is $60.00 a rod. The spinning rod's $322.00 return becomes $262.00 after overheads, or $29.11 an hour, and income tax is still to come."
            },
            {
              "type": "p",
              "text": "Now the customer total. With 15% GST the rod is $650.00 + $97.50 = $747.50. Freight of $18.00 and packaging of $6.00 make $24.00 of delivery, charged at $27.60 with GST. The total is $775.10, and a 30% deposit is $232.53, leaving $542.57 to pay. Your Return is still $322.00: tax and delivery pass through. Without GST the same rod and delivery total $674.00, and a 30% deposit is $202.20."
            }
          ]
        },
        {
          "heading": "Quotes and deposits",
          "blocks": [
            {
              "type": "p",
              "text": "Put the price in a written quote before you order anything: the rod, the main components, the price, delivery, any tax and the deposit you need. Ask the right questions first; What to ask before quoting a custom rod lists them. Keep the version the customer accepted, because the finished rod may change along the way."
            },
            {
              "type": "p",
              "text": "Take a deposit before you buy parts for a custom build. Many builders ask for enough to cover the components, so a customer who walks away does not leave you holding a blank cut to their length. Recording a customer deposit on a rod build covers keeping the agreed deposit and the money received straight."
            }
          ]
        },
        {
          "heading": "How to avoid undercharging",
          "blocks": [
            {
              "type": "list",
              "items": [
                "Cost from the full parts list every time, not from memory.",
                "Time your builds and check the hourly return before you send a quote.",
                "Price custom work, such as cross wraps, inlays and decals, by the extra hours it takes.",
                "Re-quote when the customer changes the specification; do not absorb it.",
                "Check last month's prices against what parts cost you now."
              ]
            }
          ]
        },
        {
          "heading": "How Studio handles this",
          "blocks": [
            {
              "type": "steps",
              "items": [
                "Add each component to the build with its quantity and buy price; Studio totals the Components Cost.",
                "Enter one Job Price, before tax. Studio shows Your Return straight under it, before overheads and income tax.",
                "Or open Advanced Pricing, enter a Target Return or a Target Margin, and Apply the Job Price it proposes.",
                "Choose Collection, or Courier / Shipping with Freight and Packaging. Studio adds delivery to the customer’s total at cost, plus tax where it applies, so it does not change Your Return.",
                "If tax is set up in Settings, it is added to the Total Price; it can be switched off for a single build.",
                "Turn on Deposit Required and set it as a percentage of the total or a dollar amount, then send the Customer Quote."
              ]
            },
            {
              "type": "p",
              "text": "Hours are your own to track: divide the Your Return figure by them to get the hourly test above."
            }
          ]
        },
        {
          "heading": "Try it in the demonstration",
          "blocks": [
            {
              "type": "p",
              "text": "Studio's demonstration builds a sample rod with fictional data, including the pricing and payments, without an account. Open the demonstration, choose Build a Rod, and watch the Components Cost, Job Price and Your Return work together."
            }
          ]
        },
        {
          "heading": "Sources and further reading",
          "blocks": [
            {
              "type": "p",
              "text": "Inland Revenue: registering for GST"
            },
            {
              "type": "p",
              "text": "Sources checked 27 December 2026."
            }
          ]
        }
      ],
      "seoTitle": "How to Price a Custom Fishing Rod — Costs, Labour & Your Return | K-Labs Studio",
      "published": "2026-11-29"
    }
  ]);


  // ---------- search ----------
  const SYNONYMS=Object.freeze({reelseat:'reel seat',reelseats:'reel seat',crosswrap:'cross wrap',buttwrap:'butt wrap',
    'fore grip':'foregrip','x wrap':'cross wrap',seats:'seat',guides:'guide',grips:'grip',wraps:'wrap'});
  function normalise(text){
    let value=String(text||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()
      .replace(/[^a-z0-9°]+/g,' ').trim();
    for(const [from,to] of Object.entries(SYNONYMS))value=value.replace(new RegExp(`\\b${from}\\b`,'g'),to);
    return value.replace(/\s+/g,' ');
  }
  function tokens(query){
    return normalise(query).split(' ').filter((t)=>t.length>0);
  }
  function blockSearchText(block){
    if(block.type==='table')return [block.caption,...block.columns,...block.rows.flat()].join(' ');
    if(block.type==='glossary')return block.items.map((item)=>`${item.term} ${item.definition}`).join(' ');
    if(block.type==='glossary-index')return block.items.map((item)=>item.letter).join(' ');
    if(block.type==='figure')return [block.caption,block.alt].join(' ');
    return block.text||(block.items||[]).join(' ');
  }
  function articleBody(article){
    return article.sections.map((s)=>[s.heading,...s.blocks.map(blockSearchText)].join(' ')).join(' ');
  }
  // Studio's articles: the verified ones, plus drafts for local review when present (never on the live site).
  let drafts=[];
  let all=ARTICLES;
  function buildIndex(list){
    return list.map((article)=>({
      article,
      title:normalise(article.title),
      aliases:normalise((article.aliases||[]).join(' | ')),
      tags:normalise((article.tags||[]).join(' ')),
      summary:normalise(article.summary),
      body:normalise(articleBody(article))
    }));
  }
  let INDEX=buildIndex(all);
  function useDrafts(list){
    const ids=new Set(ARTICLES.map((a)=>a.id));
    drafts=Object.freeze((Array.isArray(list)?list:[]).filter((a)=>a && a.id && a.status!=='verified' && !ids.has(a.id)));
    all=Object.freeze([...ARTICLES,...drafts]);
    INDEX=buildIndex(all);
    return drafts.length;
  }
  function articles(){
    return all;
  }
  // Every word of the query must appear somewhere (title, tags, summary or body); title words count most.
  function search(query){
    const words=tokens(query);
    if(!words.length)return [];
    const results=[];
    for(const entry of INDEX){
      let score=0;
      let all=true;
      for(const word of words){
        const has=(field)=>(` ${entry[field]}`).includes(` ${word}`);
        const wordScore=(has('title')?8:0)+(has('aliases')?6:0)+(has('tags')?5:0)+(has('summary')?3:0)+(has('body')?1:0);
        if(!wordScore){all=false;break;}
        score+=wordScore;
      }
      if(all)results.push({article:entry.article,score});
    }
    return results.sort((a,b)=>b.score-a.score||a.article.title.localeCompare(b.article.title));
  }
  function articlesIn(categoryId){
    return all.filter((a)=>a.category===categoryId);
  }
  function categoryOf(article){
    return CATEGORIES.find((c)=>c.id===article.category)||(
      article.id==='rod-building-glossary'&&article.category==='glossary'?{id:'glossary',title:'Glossary'}:{title:''}
    );
  }
  function glossaryTermCount(article){
    return (article?.sections||[]).reduce((total,section)=>total+(section.blocks||[]).reduce((count,block)=>count+(block.type==='glossary'?(block.items||[]).length:0),0),0);
  }
  function readMinutes(article){
    const words=(article.title+' '+article.summary+' '+articleBody(article)).split(/\s+/).length;
    return Math.max(1,Math.round(words/200));
  }

  // ---------- rendering ----------
  const states=new WeakMap();
  function el(tag,className,text){
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  }
  // Text with the query's words marked (textContent only).
  function marked(tag,className,text,query){
    const node=el(tag,className);
    const words=tokens(query).filter((w)=>w.length>1);
    const source=String(text||'');
    if(!words.length){node.textContent=source;return node;}
    const folded=source.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
    const ranges=[];
    for(const word of words){
      for(const part of word.split(' ')){
        let from=0;
        let at;
        while(part && (at=folded.indexOf(part,from))!==-1){ranges.push([at,at+part.length]);from=at+part.length;}
      }
    }
    ranges.sort((a,b)=>a[0]-b[0]);
    let cursor=0;
    for(const [start,end] of ranges){
      if(start<cursor)continue;
      if(start>cursor)node.appendChild(document.createTextNode(source.slice(cursor,start)));
      node.appendChild(el('mark','knowledge-mark',source.slice(start,end)));
      cursor=end;
    }
    if(cursor<source.length)node.appendChild(document.createTextNode(source.slice(cursor)));
    return node;
  }
  function backButton(label,onClick){
    const button=el('button','workshop-tool-nav-back knowledge-back');
    button.type='button';
    button.setAttribute('aria-label',`Back to ${label}`);
    button.appendChild(el('span','workshop-tool-nav-back__arrow','‹')).setAttribute('aria-hidden','true');
    button.appendChild(el('span','',label.toUpperCase()));
    button.addEventListener('click',onClick);
    return button;
  }
  function articleRow(article,query,host,from){
    const row=el('button','workshop-tool-launch workshop-tool-launch--landing knowledge-row');
    row.type='button';
    row.setAttribute('data-knowledge-article',article.id);
    const head=el('span','knowledge-row__head');
    head.appendChild(marked('span','workshop-tool-launch__title knowledge-row__title',article.title,query));
    if(article.status!=='verified')head.appendChild(el('span','knowledge-status','Draft'));
    row.appendChild(head);
    row.appendChild(marked('span','workshop-tool-launch__meta',article.summary,query));
    row.appendChild(el('span','knowledge-row__detail',`${categoryOf(article).title} · ${readMinutes(article)} min read`));
    row.addEventListener('click',()=>show(host,{view:'article',articleId:article.id,from}));
    return row;
  }
  function renderHome(host,state,body){
    const list=el('div','knowledge-list');
    list.setAttribute('aria-label','Knowledge Base categories');
    const glossary=all.find((article)=>article.id==='rod-building-glossary'&&article.category==='glossary');
    if(glossary){
      const row=el('button','workshop-tool-launch workshop-tool-launch--landing knowledge-row');
      row.type='button';
      row.setAttribute('data-knowledge-article',glossary.id);
      row.appendChild(el('span','workshop-tool-launch__title knowledge-row__title',glossary.title));
      row.appendChild(el('span','workshop-tool-launch__meta','An A–Z reference to rod building terminology.'));
      const count=glossaryTermCount(glossary);
      row.appendChild(el('span','knowledge-row__detail',`1 article · ${count} terms`));
      row.addEventListener('click',()=>show(host,{view:'article',articleId:glossary.id,from:{view:'home'}}));
      list.appendChild(row);
    }
    for(const category of CATEGORIES){
      const count=articlesIn(category.id).length;
      const row=el('button','workshop-tool-launch workshop-tool-launch--landing knowledge-row');
      row.type='button';
      row.setAttribute('data-knowledge-category',category.id);
      row.appendChild(el('span','workshop-tool-launch__title',category.title));
      row.appendChild(el('span','workshop-tool-launch__meta',category.meta));
      row.appendChild(el('span','knowledge-row__detail',count?`${count} ${count===1?'article':'articles'}`:'No articles yet'));
      row.addEventListener('click',()=>show(host,{view:'category',categoryId:category.id}));
      list.appendChild(row);
    }
    body.appendChild(list);
  }
  function renderResults(host,state,body){
    const results=search(state.query);
    const status=el('p','knowledge-count');
    status.setAttribute('role','status');
    status.textContent=results.length
      ?`${results.length} ${results.length===1?'article':'articles'} for “${state.query.trim()}”`
      :`Nothing matches “${state.query.trim()}”. Try reel seat, repair or cross wrap.`;
    body.appendChild(status);
    const list=el('div','knowledge-list');
    for(const {article} of results)list.appendChild(articleRow(article,state.query,host,{view:'home',query:state.query}));
    body.appendChild(list);
  }
  function renderCategory(host,state,body){
    const category=CATEGORIES.find((c)=>c.id===state.categoryId)||CATEGORIES[0];
    body.appendChild(backButton('Knowledge Base',()=>show(host,{view:'home'})));
    body.appendChild(el('h4','knowledge-heading',category.title));
    const articles=articlesIn(category.id);
    if(!articles.length){
      body.appendChild(el('p','knowledge-count','No articles in this category yet.'));
      return;
    }
    const list=el('div','knowledge-list');
    for(const article of articles)list.appendChild(articleRow(article,'',host,{view:'category',categoryId:category.id}));
    body.appendChild(list);
  }
  // Link the named primary guidance where readers need it to apply the article.
  // Inline links: each label is linked where it first appears in a paragraph of that article.
  const ARTICLE_LINKS=Object.freeze({
    "keeping-glue-where-it-belongs-on-a-rod-handle":[
      ["complete rod-building guide", "/knowledge/complete-rod-building-guide/handle-assembly/"],
      ["what reel-seat arbors do", "/knowledge/what-are-reel-seat-arbors-and-why-are-they-used/"],
      ["winding check", "/knowledge/rod-building-glossary/#term-winding-check"],
    ],
    "why-does-a-ferrule-joint-loosen-during-fishing":[
      ["how to store multi-piece rods", "/knowledge/how-should-i-store-multi-piece-rods/"],
      ["how to inspect a custom rod before a fishing trip", "/knowledge/how-do-i-inspect-a-custom-rod-before-a-fishing-trip/"],
      ["Scott Fly Rods: care and maintenance (via Flyfish Europe)", "https://flyfisheurope.com/flyfisheurope/care-and-maintenance/2785"],
      ["Orvis: how not to break your fly rod", "https://news.orvis.com/fly-fishing/classic-pro-tips-how-not-to-break-your-fly-rod"],
    ],
    "how-do-i-approach-guide-spacing-for-a-multi-piece-surf-rod":[
      ["K-Labs surf guide count discussion", "https://klabs.co.nz/surf-rod-guide-count-spacing/"],
      ["K-Labs progressive spacing guide", "https://klabs.co.nz/progressive-guide-spacing-explained/"],
      ["ferrule", "/knowledge/rod-building-glossary/#term-ferrule"],
    ],
    "can-spiral-wrapping-reduce-rod-twist-under-load":[
      ["his Simple Spiral", "https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf"],
      ["spiral wrap", "/knowledge/rod-building-glossary/#term-spiral-wrap"],
      ["spine", "/knowledge/rod-building-glossary/#term-spine"],
    ],
    "how-should-i-clean-saltwater-fishing-rods":[
      ["why guides crack or lose inserts", "/knowledge/why-do-guides-crack-or-lose-inserts/"],
      ["choosing cork or EVA grips", "/knowledge/how-do-i-choose-between-cork-and-eva-grips/"],
      ["how to store multi-piece rods", "/knowledge/how-should-i-store-multi-piece-rods/"],
      ["what maintenance customers should perform on custom rods", "/knowledge/what-maintenance-should-customers-perform-on-custom-rods/"],
      ["Orvis: extending the life of your fly fishing equipment", "https://www.orvis.co.uk/blogs/explore-orvis/fly-fishing-gear-maintenance-extending-the-life-of-your-equipment"],
      ["ONE&ONE: pack rod product care", "https://www.oneandonefishing.com/pages/pack-rod-product-care"],
      ["Shimano Canada: FAQ, rod action and reel rinsing", "https://fishshopcanada.shimano.com/pages/shimano-faq"],
      ["chapter 10 of the complete guide", "/knowledge/complete-rod-building-guide/final-inspection-and-testing/"],
    ],
    "how-should-i-store-multi-piece-rods":[
      ["why a ferrule joint loosens during fishing", "/knowledge/why-does-a-ferrule-joint-loosen-during-fishing/"],
      ["cleaning a fishing rod after saltwater use", "/knowledge/how-should-i-clean-saltwater-fishing-rods/"],
    ],
    "what-is-the-difference-between-a-quote-and-a-completed-build-record":[
      ["what a rod build confirmation should include", "/knowledge/what-should-a-rod-build-confirmation-include/"],
      ["what to include on a rod specification sheet", "/knowledge/what-should-be-included-in-a-rod-specification-sheet/"],
      ["Business.govt.nz describes", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote"],
      ["running guide", "/knowledge/rod-building-glossary/#term-running-guide"],
    ],
    "how-should-i-record-measurements-in-millimetres-and-inches":[

    ],
    "how-do-i-verify-a-printed-wrap-template-is-to-scale":[
      ["Studio demonstration", "/?demo"],
    ],
    "how-should-i-handle-delivery-charges-on-a-custom-rod":[
      ["choosing between one-piece and multi-piece rods", "/knowledge/how-does-the-number-of-blank-sections-affect-a-rod/"],
      ["how to price a custom fishing rod", "/knowledge/how-to-price-a-custom-fishing-rod/"],
      ["what to collect before quoting a custom rod", "/knowledge/what-information-should-i-collect-before-quoting-a-custom-rod/"],
      ["published parcel limits", "https://www.nzpost.co.nz/business/shipping-in-nz/oversize-surcharge"],
      ["NZ Post: complying with our sending standards", "https://www.nzpost.co.nz/business/shipping-in-nz/sending-standards"],
    ],
    "diamond-cross-wrap-layout":[
      ["Rod Builders glossary", "https://rodbuilding.org/glossary"],
      ["why decorative wraps drift off alignment", "/knowledge/why-do-decorative-wraps-wander-off-alignment/"],
      ["how to verify a printed wrap template is to scale", "/knowledge/how-do-i-verify-a-printed-wrap-template-is-to-scale/"],
      ["open the demonstration", "/?demo"],
    ],
    "why-do-guides-crack-or-lose-inserts":[
      ["how to diagnose an unexplained line break", "/knowledge/how-do-i-diagnose-an-unexplained-line-break/"],
      ["Can a damaged guide ring be replaced", "/knowledge/can-i-replace-a-damaged-guide-ring/"],
      ["Scott Fly Rods: care and maintenance (via Flyfish Europe)", "https://flyfisheurope.com/flyfisheurope/care-and-maintenance/2785"],
      ["Shimano Canada: FAQ (guide repairs)", "https://fishshopcanada.shimano.com/pages/shimano-faq"],
      ["Fuji: how to read product codes", "https://www.fujitackle.com/fujitackle/productcode/"],
    ],
    "how-do-i-select-a-hook-keeper":[
      ["complete guide’s wrapping chapter", "/knowledge/complete-rod-building-guide/guide-thread-wrapping/"],
      ["whether a damaged guide ring can be replaced", "/knowledge/can-i-replace-a-damaged-guide-ring/"],
      ["Fuji: MHKM multi hook keeper (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_MHKM.pdf"],
      ["Batson catalogue: ALPS drop shot hook keeper", "https://storage.westernbass.com/brochures/2015_batson/page190/index.html"],
      ["Mud Hole: the evolution of hook keepers", "https://mudhole.com/blogs/product-reviews/the-evolution-of-hook-keepers-in-rod-building"],
    ],
    "how-should-i-store-spare-rod-building-components":[
      ["why rod finish can stay tacky", "/knowledge/why-does-rod-finish-remain-tacky/"],
    ],
    "how-do-i-inspect-a-custom-rod-before-a-fishing-trip":[
      ["why a ferrule joint loosens during fishing", "/knowledge/why-does-a-ferrule-joint-loosen-during-fishing/"],
      ["cleaning a fishing rod after saltwater use", "/knowledge/how-should-i-clean-saltwater-fishing-rods/"],
      ["what maintenance customers should perform on custom rods", "/knowledge/what-maintenance-should-customers-perform-on-custom-rods/"],
      ["why guides crack or lose inserts", "/knowledge/why-do-guides-crack-or-lose-inserts/"],
      ["ONE&ONE: pack rod product care", "https://www.oneandonefishing.com/pages/pack-rod-product-care"],
      ["CTS: Sensor Fit joins, fit gap and care", "https://ctsfishing.com/sensor-fit/"],
      ["Shimano / PowerPro: post-trip care for braided line", "https://fishshop.shimano.com/blogs/powerpro/post-trip-care-and-maintenance-for-braided-line"],
    ],
    "how-should-i-organise-a-rod-building-bench":[
      ["what tools are essential for a beginner rod builder", "/knowledge/what-tools-are-essential-for-a-beginner-rod-builder/"],
      ["practising wrapping a rod guide", "/knowledge/how-to-practise-wrapping-a-rod-guide/"],
      ["how long to wait before using a newly finished rod", "/knowledge/how-long-should-i-wait-before-using-a-newly-finished-rod/"],
      ["storing spare rod-building components", "/knowledge/how-should-i-store-spare-rod-building-components/"],
      ["getting-started chapter", "/knowledge/complete-rod-building-guide/getting-started/"],
      ["CRB: HWS-1 hand wrapping system instructions (PDF, via Mud Hole)", "https://blog.mudhole.com/wp-content/uploads/2015/03/CRB-Hand-Wrapping-System.pdf"],
      ["Fuji: hand rod wrapper specifications (PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_rodbuilding_03.pdf"],
      ["working safely in the getting-started chapter", "/knowledge/complete-rod-building-guide/getting-started/"],
    ],
    "how-do-i-choose-a-rod-blank-for-a-particular-lure":[
      ["comparing fast and moderate rod blanks", "/knowledge/how-do-i-compare-fast-and-moderate-action-blanks/"],
      ["reading a rod’s casting-weight rating", "/knowledge/what-does-a-rod-s-casting-weight-rating-tell-me/"],
      ["choosing a blank length", "/knowledge/how-should-i-choose-a-blank-length/"],
      ["jighead weight guide", "https://klabs.co.nz/softbait-rod-jighead-weight-nz/"],
      ["CTS: Air blank series, models, lengths and pieces", "https://ctsfishing.com/product/cts-air/"],
      ["Lamiglas: line rating, power and lure rating explained", "https://www.lamiglas.com/pages/rod-education"],
    ],
    "what-does-a-rod-s-casting-weight-rating-tell-me":[
      ["checking whether a rod blank suits braid", "/knowledge/how-do-i-decide-whether-a-blank-suits-braid/"],
      ["how many running guides a rod needs", "/knowledge/how-many-running-guides-should-i-use/"],
      ["how to check casting performance after a build", "/knowledge/how-do-i-check-casting-performance-after-a-build/"],
      ["Lamiglas: line rating, power and lure rating explained", "https://www.lamiglas.com/pages/rod-education"],
      ["CTS: Air blank series, model and lure-weight options", "https://ctsfishing.com/product/cts-air/"],
      ["Line rating", "/knowledge/rod-building-glossary/#term-line-rating"],
    ],
    "how-do-i-prevent-a-reel-seat-from-rotating":[
      ["complete guide’s reel seat chapter", "/knowledge/complete-rod-building-guide/reel-seat-arbors/"],
      ["what reel seat arbors are", "/knowledge/what-are-reel-seat-arbors-and-why-are-they-used/"],
      ["whether a reel seat can be reused after removal", "/knowledge/can-i-reuse-a-reel-seat-after-removal/"],
      ["why a reel loosens in the seat", "/knowledge/why-does-my-reel-loosen-in-the-seat/"],
      ["Flex Coat: rod builders epoxy glue", "https://flexcoat.com/products/rod-builders-epoxy-glue"],
      ["Fuji: DPS reel seat specifications (PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf"],
    ],
    "why-does-my-reel-loosen-in-the-seat":[
      ["preventing a reel seat from rotating", "/knowledge/how-do-i-prevent-a-reel-seat-from-rotating/"],
      ["whether an old reel seat can be reused", "/knowledge/can-i-reuse-a-reel-seat-after-removal/"],
      ["choosing the correct reel seat size", "/knowledge/how-do-i-choose-the-correct-reel-seat-size/"],
      ["Fuji: DPS spinning pipe seat specifications (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf"],
      ["reel foot", "/knowledge/rod-building-glossary/#term-reel-foot"],
    ],
    "why-does-line-touch-the-blank-in-a-spiral-layout":[
      ["what a spiral-wrapped casting rod is", "/knowledge/what-is-a-spiral-wrapped-casting-rod/"],
      ["where a spiral transition finishes", "/knowledge/where-should-a-spiral-wrap-transition-finish/"],
      ["what guides work for a spiral-wrapped rod", "/knowledge/what-guides-work-for-a-spiral-wrapped-rod/"],
      ["Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)", "https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
    ],
    "why-does-rod-finish-remain-tacky":[
      ["how much rod wrap finish to mix", "/knowledge/how-much-epoxy-finish-should-i-use/"],
      ["how long to wait before fishing a newly finished rod", "/knowledge/how-long-should-i-wait-before-using-a-newly-finished-rod/"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Mud Hole: epoxy finish mixing, applying and curing", "https://help.mudhole.com/en-US/epoxy-finish-5014516"],
      ["ProKöte instructions (PDF)", "https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE.pdf"],
      ["WEST SYSTEM: epoxy problem solver", "https://www.westsystem.com/instruction/epoxy-problem-solver-faq/"],
    ],
    "how-many-running-guides-should-i-use":[
      ["what static guide testing checks", "/knowledge/what-is-static-guide-testing/"],
      ["guide placement chapter of the complete guide", "/knowledge/complete-rod-building-guide/guide-selection-and-placement/"],
      ["American Tackle: TiForged double-foot casting kit spacing (PDF)", "https://www.americantackle.us/_files/ugd/8bdd64_7d4c307b983948e3a3bbfe6ddc2d52c9.pdf"],
      ["American Tackle: TiForged micro casting kit spacing (PDF)", "https://www.americantackle.us/_files/ugd/8bdd64_1d8929709ed140278af7e0ad69284041.pdf"],
      ["American Tackle: guide spacing charts", "https://www.americantackle.us/guide-spacing"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["action", "/knowledge/rod-building-glossary/#term-action"],
      ["spiral wrap", "/knowledge/rod-building-glossary/#term-spiral-wrap"],
    ],
    "what-is-static-guide-testing":[
      ["how to check casting performance after a build", "/knowledge/how-do-i-check-casting-performance-after-a-build/"],
      ["complete guide’s layout chapter", "/knowledge/complete-rod-building-guide/guide-selection-and-placement/"],
      ["static load tutorial", "https://anglersresource.net/our-resources/static-load-tutorial/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
    ],
    "how-do-i-choose-left-or-right-spiral-orientation":[
      ["how to number guides in a spiral layout", "/knowledge/how-should-i-number-guides-in-a-spiral-layout/"],
      ["why line touches the blank on a spiral rod", "/knowledge/why-does-line-touch-the-blank-in-a-spiral-layout/"],
      ["what a spiral-wrapped casting rod is", "/knowledge/what-is-a-spiral-wrapped-casting-rod/"],
      ["Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)", "https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf"],
      ["spiral wrap", "/knowledge/rod-building-glossary/#term-spiral-wrap"],
    ],
    "how-do-i-quote-a-rod-repair":[
      ["Business.govt.nz describes three kinds", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote"],
      ["estimating time for a rod repair", "/knowledge/how-do-i-estimate-time-for-a-rod-repair/"],
      ["how to price a custom fishing rod", "/knowledge/how-to-price-a-custom-fishing-rod/"],
      ["documenting a repair before starting", "/knowledge/how-do-i-document-a-repair-before-starting/"],
      ["when to replace a rod part instead of repairing it", "/knowledge/when-is-replacement-better-than-repair/"],
    ],
    "how-should-i-measure-a-tapered-grip":[
      ["how to use a grip wrap calculator", "/knowledge/how-do-i-use-a-grip-wrap-calculator/"],
      ["converting circumference to diameter", "/knowledge/how-do-i-convert-circumference-to-diameter/"],
      ["recording measurements in millimetres and inches", "/knowledge/how-should-i-record-measurements-in-millimetres-and-inches/"],
      ["Mitutoyo: check points for measuring instruments (PDF)", "https://www.mitutoyo.com/Images/E12024_Check_Points_for_Measuring_Instruments.pdf"],
    ],
    "how-does-line-diameter-affect-a-guide-train":[
      ["guides for braid and leader knots", "/knowledge/how-do-i-select-guides-for-braid-and-leader-knots/"],
      ["whether a blank suits braid", "/knowledge/how-do-i-decide-whether-a-blank-suits-braid/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "how-do-i-select-guides-for-braid-and-leader-knots":[
      ["how line diameter affects a guide train", "/knowledge/how-does-line-diameter-affect-a-guide-train/"],
      ["ring dimension table", "https://www.fujitackle.com/fujitackle/productcode/"],
      ["Choosing a tip-top guide", "/knowledge/how-do-i-select-a-tip-top-guide/"],
      ["what rod guide size numbers mean", "/knowledge/what-does-guide-size-numbering-mean/"],
      ["checking whether a rod blank suits braid", "/knowledge/how-do-i-decide-whether-a-blank-suits-braid/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["Fuji: LG tip-top specifications (PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_LG_stain.pdf"],
    ],
    "what-is-the-difference-between-spinning-and-casting-guide-trains":[
      ["K-Labs casting spacing page", "/knowledge/how-do-i-determine-guide-spacing-on-a-casting-rod/"],
      ["guide spacing on a spinning rod", "/knowledge/how-do-i-determine-guide-spacing-on-a-spinning-rod/"],
      ["reduction guides versus running guides", "/knowledge/what-is-the-difference-between-reduction-guides-and-running-guides/"],
      ["what a spiral-wrapped casting rod is", "/knowledge/what-is-a-spiral-wrapped-casting-rod/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf"],
      ["American Tackle: TiForged double-foot casting kit spacing (PDF)", "https://www.americantackle.us/_files/ugd/8bdd64_7d4c307b983948e3a3bbfe6ddc2d52c9.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "why-do-calculations-differ-from-measurements-on-the-rod":[
      ["measuring a blank’s diameter", "/knowledge/how-do-i-measure-a-blank-s-diameter-accurately/"],
    ],
    "how-to-price-a-custom-fishing-rod":[
      ["Margin and markup: what is the difference?", "/knowledge/how-should-i-compare-component-cost-and-selling-price/"],
      ["What to ask before quoting a custom rod", "/knowledge/what-information-should-i-collect-before-quoting-a-custom-rod/"],
      ["Recording a customer deposit on a rod build", "/knowledge/how-should-i-record-a-customer-deposit/"],
      ["Open the demonstration", "/?demo"],
    ],
    "how-do-i-troubleshoot-an-uneven-guide-wrap-finish":[
      ["Flex Coat’s rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["WEST SYSTEM’s epoxy problem solver", "https://www.westsystem.com/instruction/epoxy-problem-solver-faq/"],
      ["Mud Hole’s article on heat and thread finish", "https://mudhole.com/blogs/tips-tricks/heat-on-thread-finish-smart-tool-or-recipe-for-failure"],
      ["why finish cracks near a guide foot", "/knowledge/why-does-thread-finish-crack-near-a-guide-foot/"],
      ["why rod finish stays tacky", "/knowledge/why-does-rod-finish-remain-tacky/"],
      ["how much epoxy finish to use", "/knowledge/how-much-epoxy-finish-should-i-use/"],
      ["how to avoid bubbles in thread finish", "/knowledge/how-do-i-avoid-bubbles-in-thread-finish/"],
      ["what causes fisheyes", "/knowledge/what-causes-fisheyes-in-rod-finish/"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["WEST SYSTEM: epoxy problem solver", "https://www.westsystem.com/instruction/epoxy-problem-solver-faq/"],
      ["Mud Hole: heat on thread finish", "https://mudhole.com/blogs/tips-tricks/heat-on-thread-finish-smart-tool-or-recipe-for-failure"],
      ["colour preserver", "/knowledge/rod-building-glossary/#term-colour-preserver"],
    ],
    "how-long-should-i-wait-before-using-a-newly-finished-rod":[
      ["why rod finish stays tacky", "/knowledge/why-does-rod-finish-remain-tacky/"],
      ["the difference between rod-building epoxy adhesive and thread finish", "/knowledge/what-is-the-difference-between-rod-building-epoxy-adhesive-and-thread-finish/"],
      ["ProKöte instructions (PDF)", "https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE.pdf"],
      ["ProKöte High Build instructions (PDF)", "https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE-highbuild.pdf"],
      ["Mud Hole: epoxy finish mixing, applying and curing", "https://help.mudhole.com/en-US/epoxy-finish-5014516"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Flex Coat: rod builders epoxy glue", "https://flexcoat.com/products/rod-builders-epoxy-glue"],
      ["Flex Coat: tip top adhesive", "https://flexcoat.com/products/tip-top-adhesive"],
      ["WEST SYSTEM: epoxy problem solver", "https://www.westsystem.com/instruction/epoxy-problem-solver-faq/"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "how-tight-should-rod-wrapping-thread-be":[
      ["complete guide’s wrapping chapter", "/knowledge/complete-rod-building-guide/guide-thread-wrapping/"],
      ["how to practise wrapping a rod guide", "/knowledge/how-to-practise-wrapping-a-rod-guide/"],
      ["why thread wraps have gaps", "/knowledge/why-do-thread-wraps-have-gaps/"],
      ["what causes thread tunnels beside guide feet", "/knowledge/what-causes-thread-tunnels-beside-guide-feet/"],
      ["how to prevent guide feet showing through thread wraps", "/knowledge/how-do-i-prevent-guide-feet-showing-through-thread-wraps/"],
      ["Fuji: EZ thread (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/11/2022_ez_01.pdf"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Mud Hole: epoxy finish mixing, applying and curing", "https://help.mudhole.com/en-US/epoxy-finish-5014516"],
      ["colour preserver", "/knowledge/rod-building-glossary/#term-colour-preserver"],
    ],
    "what-causes-finish-sagging-on-guide-wraps":[
      ["The finish fault page", "/knowledge/how-do-i-troubleshoot-an-uneven-guide-wrap-finish/"],
      ["how much rod wrap finish to mix", "/knowledge/how-much-epoxy-finish-should-i-use/"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["ProKöte instructions (PDF)", "https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE.pdf"],
      ["Mud Hole: heat on thread finish", "https://mudhole.com/blogs/tips-tricks/heat-on-thread-finish-smart-tool-or-recipe-for-failure"],
    ],
    "what-causes-fisheyes-in-rod-finish":[
      ["uneven wrap finish troubleshooting page", "/knowledge/how-do-i-troubleshoot-an-uneven-guide-wrap-finish/"],
      ["how to organise a rod-building bench", "/knowledge/how-should-i-organise-a-rod-building-bench/"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["WEST SYSTEM: epoxy problem solver", "https://www.westsystem.com/instruction/epoxy-problem-solver-faq/"],
      ["WEST SYSTEM: surface preparation", "https://www.westsystem.com/instruction/epoxy-basics/surface-preparation/"],
      ["chapter 9 of the complete guide", "/knowledge/complete-rod-building-guide/thread-finish/"],
    ],
    "why-does-thread-finish-turn-cloudy":[
      ["why rod finish stays tacky", "/knowledge/why-does-rod-finish-remain-tacky/"],
      ["how to avoid bubbles in thread finish", "/knowledge/how-do-i-avoid-bubbles-in-thread-finish/"],
      ["uneven wrap finish troubleshooting page", "/knowledge/how-do-i-troubleshoot-an-uneven-guide-wrap-finish/"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["WEST SYSTEM: epoxy problem solver", "https://www.westsystem.com/instruction/epoxy-problem-solver-faq/"],
      ["WEST SYSTEM: surface preparation", "https://www.westsystem.com/instruction/epoxy-basics/surface-preparation/"],
    ],
    "what-is-the-difference-between-rod-building-epoxy-adhesive-and-thread-finish":[
      ["how to stop a reel seat rotating", "/knowledge/how-do-i-prevent-a-reel-seat-from-rotating/"],
      ["how long to wait before fishing a newly finished rod", "/knowledge/how-long-should-i-wait-before-using-a-newly-finished-rod/"],
      ["keeping glue where it belongs on a rod handle", "/knowledge/keeping-glue-where-it-belongs-on-a-rod-handle/"],
      ["Flex Coat: rod builders epoxy glue", "https://flexcoat.com/products/rod-builders-epoxy-glue"],
      ["Flex Coat: rod wrapping finish", "https://flexcoat.com/products/flex-coat-rod-wrapping-finish"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["Mud Hole: epoxy finish mixing, applying and curing", "https://help.mudhole.com/en-US/epoxy-finish-5014516"],
      ["ProKöte instructions (PDF)", "https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE.pdf"],
      ["chapter 9 of the complete guide", "/knowledge/complete-rod-building-guide/thread-finish/"],
    ],
    "what-causes-thread-tunnels-beside-guide-feet":[
      ["complete guide’s wrapping chapter", "/knowledge/complete-rod-building-guide/guide-thread-wrapping/"],
      ["complete guide’s finishing chapter", "/knowledge/complete-rod-building-guide/thread-finish/"],
      ["why thread wraps have gaps", "/knowledge/why-do-thread-wraps-have-gaps/"],
      ["how to avoid bubbles in thread finish", "/knowledge/how-do-i-avoid-bubbles-in-thread-finish/"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Fuji: EZ thread (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/11/2022_ez_01.pdf"],
      ["guide foot", "/knowledge/rod-building-glossary/#term-guide-foot"],
    ],
    "why-do-thread-wraps-have-gaps":[
      ["how tight rod wrapping thread should be", "/knowledge/how-tight-should-rod-wrapping-thread-be/"],
      ["what causes thread tunnels beside guide feet", "/knowledge/what-causes-thread-tunnels-beside-guide-feet/"],
      ["how to practise wrapping a rod guide", "/knowledge/how-to-practise-wrapping-a-rod-guide/"],
      ["Fuji: EZ thread (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/11/2022_ez_01.pdf"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["guide foot", "/knowledge/rod-building-glossary/#term-guide-foot"],
      ["chapter 8 of the complete guide", "/knowledge/complete-rod-building-guide/guide-thread-wrapping/"],
    ],
    "why-do-decorative-wraps-wander-off-alignment":[
      ["CRB butt wrap alignment tool", "https://mudhole.com/products/crb-butt-wrap-alignment-tool"],
      ["how to verify a printed wrap template is to scale", "/knowledge/how-do-i-verify-a-printed-wrap-template-is-to-scale/"],
      ["The diamond wrap layout page", "/knowledge/diamond-cross-wrap-layout/"],
      ["Rod Builders glossary: cross wrap, diamond wrap, chevron", "https://rodbuilding.org/glossary"],
    ],
    "can-i-reuse-a-reel-seat-after-removal":[
      ["complete guide’s reel seat chapter", "/knowledge/complete-rod-building-guide/reel-seat-arbors/"],
      ["handle assembly chapter", "/knowledge/complete-rod-building-guide/handle-assembly/"],
      ["choosing the correct reel seat size", "/knowledge/how-do-i-choose-the-correct-reel-seat-size/"],
      ["Fuji: DPS reel seat specifications (PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf"],
    ],
    "how-do-i-prepare-a-blank-before-bonding-a-grip":[
      ["handle chapter", "/knowledge/complete-rod-building-guide/handle-assembly/"],
      ["keeping glue where it belongs on a rod handle", "/knowledge/keeping-glue-where-it-belongs-on-a-rod-handle/"],
      ["what reel-seat arbors do", "/knowledge/what-are-reel-seat-arbors-and-why-are-they-used/"],
      ["WEST SYSTEM: epoxy problem solver", "https://www.westsystem.com/instruction/epoxy-problem-solver-faq/"],
      ["Flex Coat: Rod Builders Epoxy Glue", "https://flexcoat.com/products/rod-builders-epoxy-glue"],
      ["Flex Coat: cork ring clamp instructions (PDF)", "https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf"],
      ["taper", "/knowledge/rod-building-glossary/#term-taper"],
    ],
    "how-do-i-inspect-a-new-blank-before-building":[
      ["measuring a blank diameter accurately", "/knowledge/how-do-i-measure-a-blank-s-diameter-accurately/"],
      ["whether rod guides need to follow the blank spine", "/knowledge/should-guides-follow-the-blank-s-spine/"],
      ["choosing a tip-top guide", "/knowledge/how-do-i-select-a-tip-top-guide/"],
      ["CTS: Sensor Fit joins, fit gap and care", "https://ctsfishing.com/sensor-fit/"],
      ["CTS: rod repairs and warranty support", "https://ctsfishing.com/repairs/"],
      ["chapter 3 of the complete guide", "/knowledge/complete-rod-building-guide/preparation-and-dry-fit/"],
    ],
    "how-do-i-choose-a-butt-cap":[
      ["K-Labs rod butt guide", "https://klabs.co.nz/which-rod-butt/"],
      ["measuring reel seat position on a rod blank", "/knowledge/how-do-i-measure-reel-seat-position/"],
      ["dry fit", "/knowledge/rod-building-glossary/#term-dry-fit"],
      ["gimbal", "/knowledge/rod-building-glossary/#term-gimbal"],
    ],
    "how-do-i-measure-reel-seat-position":[
      ["butt cap", "/knowledge/rod-building-glossary/#term-butt-cap"],
      ["fighting butt", "/knowledge/rod-building-glossary/#term-fighting-butt"],
      ["reel foot", "/knowledge/rod-building-glossary/#term-reel-foot"],
    ],
    "what-are-reel-seat-arbors-and-why-are-they-used":[
      ["reel seat chapter", "/knowledge/complete-rod-building-guide/reel-seat-arbors/"],
      ["choosing the correct reel seat size", "/knowledge/how-do-i-choose-the-correct-reel-seat-size/"],
      ["preventing a reel seat from rotating", "/knowledge/how-do-i-prevent-a-reel-seat-from-rotating/"],
      ["keeping glue where it belongs on a rod handle", "/knowledge/keeping-glue-where-it-belongs-on-a-rod-handle/"],
      ["Flex Coat: custom fitting reel seat arbors", "https://flexcoat.com/blogs/rod-building-resources/custom-fitting-reel-seat-arbors"],
      ["Fuji: DPS spinning pipe seat specifications (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf"],
    ],
    "what-is-a-winding-check":[
      ["where checks and trim rings fit on a rod handle", "/knowledge/what-are-checks-and-trim-rings-used-for/"],
      ["Measuring a blank diameter accurately", "/knowledge/how-do-i-measure-a-blank-s-diameter-accurately/"],
      ["planning a split-grip rod handle", "/knowledge/how-do-i-plan-a-split-grip-layout/"],
      ["keeping glue where it belongs on a rod handle", "/knowledge/keeping-glue-where-it-belongs-on-a-rod-handle/"],
      ["Fuji: metal parts, winding checks and seat rings (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_metalparts.pdf"],
      ["foregrip", "/knowledge/rod-building-glossary/#term-foregrip"],
      ["split grip", "/knowledge/rod-building-glossary/#term-split-grip"],
      ["taper", "/knowledge/rod-building-glossary/#term-taper"],
    ],
    "where-should-a-spiral-wrap-transition-finish":[
      ["The spiral-wrapped casting rod page", "/knowledge/what-is-a-spiral-wrapped-casting-rod/"],
      ["Why line touches the blank in a spiral layout", "/knowledge/why-does-line-touch-the-blank-in-a-spiral-layout/"],
      ["how to number guides in a spiral layout", "/knowledge/how-should-i-number-guides-in-a-spiral-layout/"],
      ["Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)", "https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["progressive spiral", "/knowledge/rod-building-glossary/#term-progressive-spiral"],
    ],
    "how-do-i-diagnose-an-unexplained-line-break":[
      ["choosing guides for braid and leader knots", "/knowledge/how-do-i-select-guides-for-braid-and-leader-knots/"],
      ["why guides crack or lose inserts", "/knowledge/why-do-guides-crack-or-lose-inserts/"],
      ["inspecting a custom rod before a fishing trip", "/knowledge/how-do-i-inspect-a-custom-rod-before-a-fishing-trip/"],
      ["Shimano / PowerPro: post-trip care for braided line", "https://fishshop.shimano.com/blogs/powerpro/post-trip-care-and-maintenance-for-braided-line"],
    ],
    "why-does-my-rod-cast-poorly-despite-premium-components":[
      ["what causes line slap during a cast", "/knowledge/what-causes-line-slap-during-a-cast/"],
      ["how to check casting performance after a build", "/knowledge/how-do-i-check-casting-performance-after-a-build/"],
      ["what a rod’s casting weight rating tells you", "/knowledge/what-does-a-rod-s-casting-weight-rating-tell-me/"],
      ["guides for braid and leader knots", "/knowledge/how-do-i-select-guides-for-braid-and-leader-knots/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["Shimano: Curado DC 150A", "https://fish.shimano.com/en-US/product/reels/baitcast/a075f00004dfpuqat.html"],
      ["action", "/knowledge/rod-building-glossary/#term-action"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
    ],
    "how-do-i-determine-guide-spacing-on-a-casting-rod":[
      ["How to measure guide positions", "/knowledge/how-should-i-measure-guide-positions/"],
      ["how many running guides a rod needs", "/knowledge/how-many-running-guides-should-i-use/"],
      ["guide spacing on a spinning rod", "/knowledge/how-do-i-determine-guide-spacing-on-a-spinning-rod/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["American Tackle: TiForged double-foot casting kit spacing (PDF)", "https://www.americantackle.us/_files/ugd/8bdd64_7d4c307b983948e3a3bbfe6ddc2d52c9.pdf"],
      ["American Tackle: guide spacing charts", "https://www.americantackle.us/guide-spacing"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "what-is-a-spiral-wrapped-casting-rod":[
      ["K-Labs’ acid-wrap article", "https://klabs.co.nz/acid-wrap-jig-rods-the-pros-cons-and-why-theyre-still-around/"],
      ["Where a spiral wrap transition should finish", "/knowledge/where-should-a-spiral-wrap-transition-finish/"],
      ["How to number guides in a spiral layout", "/knowledge/how-should-i-number-guides-in-a-spiral-layout/"],
      ["what guides work for a spiral-wrapped rod", "/knowledge/what-guides-work-for-a-spiral-wrapped-rod/"],
      ["left or right spiral orientation", "/knowledge/how-do-i-choose-left-or-right-spiral-orientation/"],
      ["whether spiral wrapping reduces rod twist under load", "/knowledge/can-spiral-wrapping-reduce-rod-twist-under-load/"],
      ["Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)", "https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "how-do-i-check-whether-a-guide-train-is-aligned":[
      ["how to number guides in a spiral layout", "/knowledge/how-should-i-number-guides-in-a-spiral-layout/"],
      ["how to measure guide positions", "/knowledge/how-should-i-measure-guide-positions/"],
      ["how tight rod wrapping thread should be", "/knowledge/how-tight-should-rod-wrapping-thread-be/"],
      ["Fuji: SKSS and SKTS skeleton reel seats (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_SKSS_SKTS.pdf"],
    ],
    "how-do-i-measure-a-blank-s-diameter-accurately":[
      ["taper", "/knowledge/rod-building-glossary/#term-taper"],
      ["winding check", "/knowledge/rod-building-glossary/#term-winding-check"],
      ["dry fit", "/knowledge/rod-building-glossary/#term-dry-fit"],
      ["chapter 3 of the complete guide", "/knowledge/complete-rod-building-guide/preparation-and-dry-fit/"],
    ],
    "how-does-reel-size-influence-spinning-guide-placement":[
      ["The stripper guide page", "/knowledge/where-should-the-stripper-guide-sit-on-a-spinning-rod/"],
      ["whether a rod can be designed for more than one reel", "/knowledge/can-a-rod-be-designed-for-more-than-one-reel/"],
      ["guide spacing on a spinning rod", "/knowledge/how-do-i-determine-guide-spacing-on-a-spinning-rod/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["new guide concept", "/knowledge/rod-building-glossary/#term-new-guide-concept-ngc"],
      ["reduction guide", "/knowledge/rod-building-glossary/#term-reduction-guide"],
    ],
    "what-does-guide-size-numbering-mean":[
      ["ring dimension table", "https://www.fujitackle.com/fujitackle/productcode/"],
      ["guides for braid and leader knots", "/knowledge/how-do-i-select-guides-for-braid-and-leader-knots/"],
      ["can a damaged guide ring be replaced", "/knowledge/can-i-replace-a-damaged-guide-ring/"],
      ["choosing a tip-top guide", "/knowledge/how-do-i-select-a-tip-top-guide/"],
      ["choosing guide ring material", "/knowledge/how-do-i-choose-guide-ring-material/"],
      ["Fuji: surf and sport-casting reference specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/17_nage.pdf"],
      ["Fuji: LG tip-top specifications (PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_LG_stain.pdf"],
      ["Mud Hole: replacing a tip-top", "https://mudhole.com/blogs/tips-tricks/6-simple-steps-to-replace-a-tip-top"],
      ["SiC", "/knowledge/rod-building-glossary/#term-sic"],
      ["Torzite", "/knowledge/rod-building-glossary/#term-torzite"],
    ],
    "what-is-the-difference-between-reduction-guides-and-running-guides":[
      ["What the KR concept guide system is", "/knowledge/what-is-the-kr-concept-guide-system/"],
      ["The choke point", "/knowledge/what-is-a-choke-point-in-spinning-guide-layouts/"],
      ["stripper guide page", "/knowledge/where-should-the-stripper-guide-sit-on-a-spinning-rod/"],
      ["can a damaged guide ring be replaced", "/knowledge/can-i-replace-a-damaged-guide-ring/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["new guide concept", "/knowledge/rod-building-glossary/#term-new-guide-concept-ngc"],
    ],
    "where-should-the-stripper-guide-sit-on-a-spinning-rod":[
      ["how reel size influences guide placement", "/knowledge/how-does-reel-size-influence-spinning-guide-placement/"],
      ["Fuji KR Concept", "/knowledge/what-is-the-kr-concept-guide-system/"],
      ["what a choke point is", "/knowledge/what-is-a-choke-point-in-spinning-guide-layouts/"],
      ["how to measure guide positions", "/knowledge/how-should-i-measure-guide-positions/"],
      ["static guide testing", "/knowledge/what-is-static-guide-testing/"],
      ["Fuji: reference guide specifications, 2023 (PDF, Japanese)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["American Tackle: TiForged double-foot spinning kit spacing (PDF)", "https://www.americantackle.us/_files/ugd/8bdd64_871a674de70a463c885ee58f01551c87.pdf"],
      ["guide train", "/knowledge/rod-building-glossary/#term-guide-train"],
      ["action", "/knowledge/rod-building-glossary/#term-action"],
      ["New Guide Concept", "/knowledge/rod-building-glossary/#term-new-guide-concept-ngc"],
    ],
    "how-do-i-compare-fast-and-moderate-action-blanks":[
      ["rod power versus action", "/knowledge/what-is-the-difference-between-rod-power-and-action/"],
      ["what blank recovery speed describes", "/knowledge/what-does-blank-recovery-speed-mean/"],
      ["choosing a rod blank for a particular lure", "/knowledge/how-do-i-choose-a-rod-blank-for-a-particular-lure/"],
      ["Shimano Canada: FAQ, rod action and reel rinsing", "https://fishshopcanada.shimano.com/pages/shimano-faq"],
      ["CTS: Air blank series, models, lengths and pieces", "https://ctsfishing.com/product/cts-air/"],
      ["CTS: TurboTaper", "https://ctsfishing.com/turbotaper/"],
    ],
    "how-do-i-decide-whether-a-blank-suits-braid":[
      ["how line diameter affects a guide train", "/knowledge/how-does-line-diameter-affect-a-guide-train/"],
      ["choosing guide ring material", "/knowledge/how-do-i-choose-guide-ring-material/"],
      ["choosing guides for braid and leader knots", "/knowledge/how-do-i-select-guides-for-braid-and-leader-knots/"],
      ["reading a rod’s casting-weight rating", "/knowledge/what-does-a-rod-s-casting-weight-rating-tell-me/"],
      ["Lamiglas: line rating, power and lure rating explained", "https://www.lamiglas.com/pages/rod-education"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["Fuji: how to read product codes, with ring dimension table (Japanese)", "https://www.fujitackle.com/fujitackle/productcode/"],
    ],
    "should-guides-follow-the-blank-s-spine":[
      ["spinning and casting guide trains compared", "/knowledge/what-is-the-difference-between-spinning-and-casting-guide-trains/"],
      ["what a spiral-wrapped casting rod is", "/knowledge/what-is-a-spiral-wrapped-casting-rod/"],
      ["checking rod guide alignment at the bench", "/knowledge/how-do-i-check-whether-a-guide-train-is-aligned/"],
      ["print spine marks", "https://ctsfishing.com/product/cts-air/"],
      ["Tom Kirkman, RodMaker Magazine: About rod “spine” (PDF)", "https://www.rodmakermagazine.com/wp-content/uploads/2024/05/rodspine.pdf"],
      ["chapter 3 of the complete guide", "/knowledge/complete-rod-building-guide/preparation-and-dry-fit/"],
    ],
    "what-does-blank-recovery-speed-mean":[
      ["graphite versus fibreglass blanks", "/knowledge/what-is-the-difference-between-graphite-and-fibreglass-blanks/"],
      ["comparing fast and moderate rod blanks", "/knowledge/how-do-i-compare-fast-and-moderate-action-blanks/"],
      ["rod power versus action", "/knowledge/what-is-the-difference-between-rod-power-and-action/"],
      ["tonnage article", "https://klabs.co.nz/carbon-tonnage-24t-30t-36t-explained-nz/"],
      ["CTS: materials and fibre systems", "https://ctsfishing.com/materials/"],
      ["CTS: TurboTaper", "https://ctsfishing.com/turbotaper/"],
      ["modulus", "/knowledge/rod-building-glossary/#term-modulus"],
      ["taper", "/knowledge/rod-building-glossary/#term-taper"],
    ],
    "what-is-the-difference-between-rod-power-and-action":[
      ["comparing fast and moderate rod blanks", "/knowledge/how-do-i-compare-fast-and-moderate-action-blanks/"],
      ["reading a rod’s casting-weight rating", "/knowledge/what-does-a-rod-s-casting-weight-rating-tell-me/"],
      ["Batson publishes CCS data", "https://batsonenterprises.com/rainshadow-rod-blank-ccs-data"],
      ["Common Cents System", "https://common-cents.info/wp-content/uploads/2024/07/CCS-Process.pdf"],
      ["chapter 2 of the complete guide", "/knowledge/complete-rod-building-guide/blank-and-components/"],
    ],
    "what-is-the-difference-between-single-foot-and-double-foot-guides":[
      ["casting spacing worked example", "/knowledge/how-do-i-determine-guide-spacing-on-a-casting-rod/"],
      ["what rod guide size numbers mean", "/knowledge/what-does-guide-size-numbering-mean/"],
      ["whether to use titanium guide frames", "/knowledge/should-i-use-titanium-guide-frames/"],
      ["can a damaged guide ring be replaced", "/knowledge/can-i-replace-a-damaged-guide-ring/"],
      ["Fuji: KW stainless guide specifications (PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_KW_stain.pdf"],
      ["Fuji: KL titanium guide specifications (PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/11/2022_KL_titanium.pdf"],
      ["Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf"],
      ["American Tackle: TiForged double-foot casting kit spacing (PDF)", "https://www.americantackle.us/_files/ugd/8bdd64_7d4c307b983948e3a3bbfe6ddc2d52c9.pdf"],
    ],
    "how-do-i-compare-guide-sets-by-total-weight":[
      ["what blank recovery speed describes", "/knowledge/what-does-blank-recovery-speed-mean/"],
    ],
    "how-does-the-number-of-blank-sections-affect-a-rod":[
      ["why a ferrule joint loosens during fishing", "/knowledge/why-does-a-ferrule-joint-loosen-during-fishing/"],
      ["how to store multi-piece rods", "/knowledge/how-should-i-store-multi-piece-rods/"],
      ["guide spacing for a multi-piece surf rod", "/knowledge/how-do-i-approach-guide-spacing-for-a-multi-piece-surf-rod/"],
      ["Sensor Fit joins", "https://ctsfishing.com/sensor-fit/"],
      ["CTS: blank technology, internal ferrules and helix core", "https://ctsfishing.com/technology/"],
      ["CTS: Air blank series, models, lengths and pieces", "https://ctsfishing.com/product/cts-air/"],
      ["ONE&ONE: pack rod product care", "https://www.oneandonefishing.com/pages/pack-rod-product-care"],
    ],
    "what-is-the-difference-between-graphite-and-fibreglass-blanks":[
      ["solid and tubular carbon blanks compared", "/knowledge/comparing-solid-and-tubular-carbon-blanks/"],
      ["choosing a blank for a particular lure", "/knowledge/how-do-i-choose-a-rod-blank-for-a-particular-lure/"],
      ["power and action", "/knowledge/what-is-the-difference-between-rod-power-and-action/"],
      ["K-Labs’ glass vs carbon surf rods article", "https://klabs.co.nz/glass-vs-carbon-surf-rods-the-real-difference-isnt-what-most-people-think/"],
      ["CTS Fishing: materials and build systems", "https://ctsfishing.com/materials/"],
      ["St. Croix: Legend Glass model specifications", "https://stcroixrods.com/products/legend-glass"],
      ["K-Labs: understanding blank action", "https://klabs.co.nz/understanding-the-action-of-fishing-rod-blanks-why-it-matters/"],
      ["modulus", "/knowledge/rod-building-glossary/#term-modulus"],
      ["taper", "/knowledge/rod-building-glossary/#term-taper"],
      ["what rod blank recovery speed describes", "/knowledge/what-does-blank-recovery-speed-mean/"],
    ],
    "when-is-replacement-better-than-repair":[
      ["how to quote a rod repair", "/knowledge/how-do-i-quote-a-rod-repair/"],
      ["estimating time for a rod repair", "/knowledge/how-do-i-estimate-time-for-a-rod-repair/"],
      ["documenting a repair before starting", "/knowledge/how-do-i-document-a-repair-before-starting/"],
      ["recording a rod tip repair", "/knowledge/recording-a-rod-tip-repair/"],
      ["article on why rod tips break", "https://klabs.co.nz/why-fishing-rod-tips-break-nz/"],
      ["CTS: rod repairs and warranty support", "https://ctsfishing.com/repairs/"],
    ],
    "how-should-i-list-components-used-in-a-refurbishment":[
      ["documenting a repair before starting", "/knowledge/how-do-i-document-a-repair-before-starting/"],
      ["how to quote a rod repair", "/knowledge/how-do-i-quote-a-rod-repair/"],
      ["preparing a customer invoice for a custom rod", "/knowledge/how-should-i-prepare-a-customer-facing-invoice/"],
      ["Business.govt.nz: how to prepare an invoice", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-an-invoice"],
    ],
    "how-should-i-prepare-a-customer-facing-invoice":[
      ["Inland Revenue’s taxable supply information guidance", "https://www.ird.govt.nz/gst/tax-invoices-for-gst/how-tax-invoices-for-gst-work"],
      ["recording a customer deposit", "/knowledge/how-should-i-record-a-customer-deposit/"],
      ["how to price a custom fishing rod", "/knowledge/how-to-price-a-custom-fishing-rod/"],
      ["Business.govt.nz: how to prepare an invoice", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-an-invoice"],
    ],
    "how-should-i-record-a-customer-deposit":[
      ["what a rod build confirmation should include", "/knowledge/what-should-a-rod-build-confirmation-include/"],
      ["preparing a customer invoice for a custom rod", "/knowledge/how-should-i-prepare-a-customer-facing-invoice/"],
      ["Business.govt.nz: how to prepare a quote", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote"],
      ["Business.govt.nz: how to prepare an invoice", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-an-invoice"],
    ],
    "what-information-should-i-collect-before-quoting-a-custom-rod":[
      ["Business.govt.nz suggests", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote"],
    ],
    "what-should-a-rod-build-confirmation-include":[
      ["a rod quote versus a completed build record", "/knowledge/what-is-the-difference-between-a-quote-and-a-completed-build-record/"],
      ["recording a customer deposit", "/knowledge/how-should-i-record-a-customer-deposit/"],
      ["quoting delivery charges for a custom rod", "/knowledge/how-should-i-handle-delivery-charges-on-a-custom-rod/"],
      ["Business.govt.nz: how to prepare a quote", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote"],
    ],
    "what-should-be-included-in-a-rod-specification-sheet":[
      ["how to measure guide positions", "/knowledge/how-should-i-measure-guide-positions/"],
      ["recording measurements in millimetres and inches", "/knowledge/how-should-i-record-measurements-in-millimetres-and-inches/"],
      ["first-build worksheet", "/knowledge/complete-rod-building-guide/worksheet/"],
      ["a rod quote versus a completed build record", "/knowledge/what-is-the-difference-between-a-quote-and-a-completed-build-record/"],
      ["checking a completed rod before customer handover", "/knowledge/how-should-i-test-a-completed-rod-before-delivery/"],
      ["Business.govt.nz: how to prepare a quote", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote"],
    ],
    "how-to-remove-dents-from-eva-fishing-rod-grips":[
      ["complete rod-building guide", "/knowledge/complete-rod-building-guide/final-inspection-and-testing/"],
      ["guidance on grip materials", "https://help.mudhole.com/en-US/choosing-the-right-grip-material-5014503"],
      ["published a steam trial on EVA", "https://tomozoufreedom.com/post-1610/"],
    ],
    "why-does-my-rod-s-handle-feel-uncomfortable":[
      ["measuring reel seat position on a rod blank", "/knowledge/how-do-i-measure-reel-seat-position/"],
      ["dry fit", "/knowledge/rod-building-glossary/#term-dry-fit"],
    ],
    "what-maintenance-should-customers-perform-on-custom-rods":[
      ["how to clean saltwater fishing rods", "/knowledge/how-should-i-clean-saltwater-fishing-rods/"],
      ["how to inspect a custom rod before a fishing trip", "/knowledge/how-do-i-inspect-a-custom-rod-before-a-fishing-trip/"],
      ["why a ferrule works loose", "/knowledge/why-does-a-ferrule-joint-loosen-during-fishing/"],
      ["how to store multi-piece rods", "/knowledge/how-should-i-store-multi-piece-rods/"],
      ["Orvis UK: extending the life of your fly fishing equipment", "https://www.orvis.co.uk/blogs/explore-orvis/fly-fishing-gear-maintenance-extending-the-life-of-your-equipment"],
      ["Orvis: how not to break your fly rod", "https://news.orvis.com/fly-fishing/classic-pro-tips-how-not-to-break-your-fly-rod"],
      ["ONE&ONE: pack rod product care", "https://www.oneandonefishing.com/pages/pack-rod-product-care"],
      ["Scott Fly Rods: care and maintenance (via Flyfish Europe)", "https://flyfisheurope.com/flyfisheurope/care-and-maintenance/2785"],
    ],
    "what-tools-are-essential-for-a-beginner-rod-builder":[
      ["how tight wrapping thread should be", "/knowledge/how-tight-should-rod-wrapping-thread-be/"],
      ["measuring a blank’s diameter accurately", "/knowledge/how-do-i-measure-a-blank-s-diameter-accurately/"],
      ["The Complete Rod Building Guide", "/knowledge/complete-rod-building-guide/"],
      ["preparation and dry fit", "/knowledge/complete-rod-building-guide/preparation-and-dry-fit/"],
      ["grip reamers", "/knowledge/complete-rod-building-guide/grip-reamers/"],
      ["handle assembly", "/knowledge/complete-rod-building-guide/handle-assembly/"],
      ["guide selection and placement", "/knowledge/complete-rod-building-guide/guide-selection-and-placement/"],
      ["guide thread wrapping", "/knowledge/complete-rod-building-guide/guide-thread-wrapping/"],
      ["thread finish", "/knowledge/complete-rod-building-guide/thread-finish/"],
      ["practise wrapping a guide", "/knowledge/how-to-practise-wrapping-a-rod-guide/"],
      ["Flex Coat: Hand Rod Wrapper HW1 instructions", "https://flexcoat.com/blogs/rod-building-resources/hand-rod-wrapper-hw1-instructions"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["Mud Hole: removing bubbles from finish", "https://help.mudhole.com/en-US/how-do-i-get-rid-of-bubbles-in-my-finish-114449"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "how-should-i-number-guides-in-a-spiral-layout":[
      ["how to measure guide positions", "/knowledge/how-should-i-measure-guide-positions/"],
      ["how to check a guide train is aligned", "/knowledge/how-do-i-check-whether-a-guide-train-is-aligned/"],
      ["The spiral-wrapped casting rod page", "/knowledge/what-is-a-spiral-wrapped-casting-rod/"],
      ["Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)", "https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
    ],
    "how-do-i-choose-between-cork-and-eva-grips":[
      ["how to check rod balance before bonding grips", "/knowledge/how-do-i-check-rod-balance-before-bonding-grips/"],
      ["grip reamers chapter", "/knowledge/complete-rod-building-guide/grip-reamers/"],
      ["handle assembly chapter", "/knowledge/complete-rod-building-guide/handle-assembly/"],
      ["K-Labs’ article on fitting grips to a reel seat", "https://klabs.co.nz/how-to-fit-fishing-rod-grips-correctly-building-a-seamless-connection-between-grip-and-reel-seat/"],
      ["K-Labs’ grips article", "https://klabs.co.nz/getting-a-grip-on-grips/"],
      ["American Tackle: EVA foam foregrips", "https://www.americantackle.us/product-page/eva-foam-foregrips"],
      ["American Tackle: cork foregrips", "https://www.americantackle.us/product-page/cork-foregrip"],
      ["balance point", "/knowledge/rod-building-glossary/#term-balance-point"],
    ],
    "how-do-i-plan-a-split-grip-layout":[
      ["what a winding check does on a fishing rod", "/knowledge/what-is-a-winding-check/"],
      ["checking rod balance during a handle dry fit", "/knowledge/how-do-i-check-rod-balance-before-bonding-grips/"],
      ["how to measure reel seat position", "/knowledge/how-do-i-measure-reel-seat-position/"],
      ["American Tackle: TiForged double-foot spinning kit spacing, with rear-grip lengths (PDF)", "https://www.americantackle.us/_files/ugd/8bdd64_871a674de70a463c885ee58f01551c87.pdf"],
      ["Fuji: metal parts, winding checks and seat rings (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_metalparts.pdf"],
      ["Flex Coat: cork ring clamp instructions (PDF)", "https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf"],
      ["chapter 6 of the complete guide", "/knowledge/complete-rod-building-guide/handle-assembly/"],
    ],
    "how-do-i-choose-guide-ring-material":[
      ["titanium guide frames", "/knowledge/should-i-use-titanium-guide-frames/"],
      ["braid and leader knots", "/knowledge/how-do-i-select-guides-for-braid-and-leader-knots/"],
      ["what guide size numbers mean", "/knowledge/what-does-guide-size-numbering-mean/"],
      ["replacing a damaged guide ring", "/knowledge/can-i-replace-a-damaged-guide-ring/"],
      ["Fuji: SiC ring (Japanese)", "https://www.fujitackle.com/fujitackle/onlyone/sic-ring/"],
      ["Fuji: TORZITE ring (Japanese)", "https://www.fujitackle.com/fujitackle/onlyone/torzite/"],
      ["Fuji: reference guide specifications, 2023 (PDF, Japanese)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["Fuji: titanium KB guide sheet (PDF, Japanese)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_KB_titanium.pdf"],
      ["Batson Enterprises: ALPS rod components", "https://batsonenterprises.com/alps-rod-components-tools"],
      ["Kyocera: Vickers hardness of fine ceramics", "https://global.kyocera.com/prdct/fc/list/tokusei/koudo/index.html"],
      ["Kyocera: fracture toughness of fine ceramics", "https://global.kyocera.com/prdct/fc/material-property/property/fracture-toughness/index.html"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "should-i-position-the-reel-seat-before-spacing-guides":[
      ["how to measure reel seat position", "/knowledge/how-do-i-measure-reel-seat-position/"],
      ["guide spacing on a casting rod", "/knowledge/how-do-i-determine-guide-spacing-on-a-casting-rod/"],
      ["how reel size affects spinning guide placement", "/knowledge/how-does-reel-size-influence-spinning-guide-placement/"],
      ["how to measure guide positions", "/knowledge/how-should-i-measure-guide-positions/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
    ],
    "should-i-use-titanium-guide-frames":[
      ["OpenStax University Physics", "https://openstax.org/books/university-physics-volume-1/pages/10-4-moment-of-inertia-and-rotational-kinetic-energy"],
      ["Comparing guide sets by total weight", "/knowledge/how-do-i-compare-guide-sets-by-total-weight/"],
      ["cleaning saltwater rods", "/knowledge/how-should-i-clean-saltwater-fishing-rods/"],
      ["Fuji: titanium frames (Japanese)", "https://www.fujitackle.com/fujitackle/onlyone/titaniumframe/"],
      ["Fuji: how to read product codes (Japanese)", "https://www.fujitackle.com/fujitackle/productcode/"],
      ["Fuji: titanium KB guide sheet (PDF, Japanese)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_KB_titanium.pdf"],
      ["Batson Enterprises: ALPS rod components", "https://batsonenterprises.com/alps-rod-components-tools"],
      ["OpenStax: moment of inertia", "https://openstax.org/books/university-physics-volume-1/pages/10-4-moment-of-inertia-and-rotational-kinetic-energy"],
      ["SiC", "/knowledge/rod-building-glossary/#term-sic"],
      ["Torzite", "/knowledge/rod-building-glossary/#term-torzite"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
    ],
    "how-do-i-convert-circumference-to-diameter":[
      ["measuring a blank’s diameter", "/knowledge/how-do-i-measure-a-blank-s-diameter-accurately/"],
      ["winding check", "/knowledge/rod-building-glossary/#term-winding-check"],
    ],
    "rod-building-glossary":[

    ],
    "can-a-rod-be-designed-for-more-than-one-reel":[
      ["how reel size affects spinning guide placement", "/knowledge/how-does-reel-size-influence-spinning-guide-placement/"],
      ["static check", "/knowledge/what-is-static-guide-testing/"],
      ["where the stripper guide should sit on a spinning rod", "/knowledge/where-should-the-stripper-guide-sit-on-a-spinning-rod/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
    ],
    "how-should-i-select-a-surf-rod-stripper-guide":[
      ["The stripper guide page", "/knowledge/where-should-the-stripper-guide-sit-on-a-spinning-rod/"],
      ["how to select guides for braid and leader knots", "/knowledge/how-do-i-select-guides-for-braid-and-leader-knots/"],
      ["Fuji: surf and sport-casting reference specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/17_nage.pdf"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "how-do-i-check-rod-balance-before-bonding-grips":[
      ["why a rod feels tip-heavy", "/knowledge/why-does-my-rod-feel-tip-heavy/"],
      ["how to measure reel seat position", "/knowledge/how-do-i-measure-reel-seat-position/"],
      ["choosing a butt cap", "/knowledge/how-do-i-choose-a-butt-cap/"],
      ["Fuji: BRC and BRC-GC butt caps (PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/10/2022_BRC_BRC-GC.pdf"],
      ["Flex Coat: cork ring clamp instructions (PDF)", "https://flexcoat.com/wp-content/uploads/CorkRingClamp2023.pdf"],
      ["dry fit", "/knowledge/rod-building-glossary/#term-dry-fit"],
    ],
    "why-does-my-rod-feel-tip-heavy":[
      ["checking rod balance during a handle dry fit", "/knowledge/how-do-i-check-rod-balance-before-bonding-grips/"],
    ],
    "how-should-i-test-a-completed-rod-before-delivery":[
      ["complete guide’s final chapter", "/knowledge/complete-rod-building-guide/final-inspection-and-testing/"],
      ["how long to wait before using a newly finished rod", "/knowledge/how-long-should-i-wait-before-using-a-newly-finished-rod/"],
      ["what a static guide check tells you", "/knowledge/what-is-static-guide-testing/"],
      ["how to check casting performance after a build", "/knowledge/how-do-i-check-casting-performance-after-a-build/"],
      ["what to include in a rod specification sheet", "/knowledge/what-should-be-included-in-a-rod-specification-sheet/"],
      ["ONE&ONE: pack rod product care", "https://www.oneandonefishing.com/pages/pack-rod-product-care"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "how-do-i-check-casting-performance-after-a-build":[
      ["K-Labs surf rod length comparison", "https://klabs.co.nz/12ft-vs-13ft-vs-14ft-surf-rod-casting-distance/"],
      ["K-Labs guide to surfcasting distance", "https://klabs.co.nz/why-surfcasting-rods-dont-cast-farther-nz/"],
      ["K-Labs glass and carbon surf rod comparison", "https://klabs.co.nz/glass-vs-carbon-surf-rods-the-real-difference-isnt-what-most-people-think/"],
      ["action", "/knowledge/rod-building-glossary/#term-action"],
      ["chapter 10 of the complete guide", "/knowledge/complete-rod-building-guide/final-inspection-and-testing/"],
    ],
    "what-causes-line-slap-during-a-cast":[
      ["why premium components can still cast poorly", "/knowledge/why-does-my-rod-cast-poorly-despite-premium-components/"],
      ["stripper guide page", "/knowledge/where-should-the-stripper-guide-sit-on-a-spinning-rod/"],
      ["choke point page", "/knowledge/what-is-a-choke-point-in-spinning-guide-layouts/"],
      ["how reel size affects spinning guide placement", "/knowledge/how-does-reel-size-influence-spinning-guide-placement/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
    ],
    "what-is-a-choke-point-in-spinning-guide-layouts":[
      ["stripper guide page", "/knowledge/where-should-the-stripper-guide-sit-on-a-spinning-rod/"],
      ["How the reduction guides differ from running guides", "/knowledge/what-is-the-difference-between-reduction-guides-and-running-guides/"],
      ["what the KR concept guide system is", "/knowledge/what-is-the-kr-concept-guide-system/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["Fuji: area-rod spinning reference specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/05_ariarod_spinning.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
      ["action", "/knowledge/rod-building-glossary/#term-action"],
    ],
    "what-is-the-kr-concept-guide-system":[
      ["Fuji MC and KW frames", "/knowledge/fuji-mc-guides/"],
      ["Fuji guide layout reference", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["choke guide", "/knowledge/rod-building-glossary/#term-choke-guide"],
      ["choke point", "/knowledge/rod-building-glossary/#term-choke-point"],
    ],
    "fuji-mc-guides":[
      ["selecting and placing guides", "/knowledge/complete-rod-building-guide/guide-selection-and-placement/"],
      ["Fuji KR Concept", "/knowledge/what-is-the-kr-concept-guide-system/"],
      ["guide ring material", "/knowledge/how-do-i-choose-guide-ring-material/"],
      ["Fuji's official MC medium-duty SiC specification sheet", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2026/07/2026.6.24_2026AutumnNew_MC-MDS.pdf"],
      ["Watch Fuji's official MC40 preview", "https://www.youtube.com/watch?v=6Cj4zEwFJfg"],
      ["K-Labs Studio Guide Spacing Calculator", "https://studio.klabs.co.nz/"],
      ["planning a spinning rod’s guide spacing", "/knowledge/how-do-i-determine-guide-spacing-on-a-spinning-rod/"],
      ["static guide testing", "/knowledge/what-is-static-guide-testing/"],
      ["Fuji: MC design announcement, 13 March 2026", "https://www.fujitackle.com/news/worldwide/15100/"],
      ["Fuji: autumn product announcement, 16 July 2026", "https://www.fujitackle.com/news/info/15384/"],
      ["Fuji: MC medium-duty SiC technical specification", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2026/07/2026.6.24_2026AutumnNew_MC-MDS.pdf"],
      ["Fuji: MC heavy-duty SiC technical specification", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2026/06/2026.6.24_2026AutumnNew_MC-HDS.pdf"],
      ["Fuji: MC40 preview, 18 December 2026 (NZ time)", "https://www.youtube.com/watch?v=6Cj4zEwFJfg"],
      ["Anglers Resource: MC range and model options", "https://anglersresource.net/product/next-generation-tangle-free-guide/"],
      ["Mud Hole: listed MC ring, size and frame variants", "https://mudhole.com/products/fuji-mc-concept-guides"],
      ["guide train", "/knowledge/rod-building-glossary/#term-guide-train"],
      ["reduction guide", "/knowledge/rod-building-glossary/#term-reduction-guide"],
      ["running guide", "/knowledge/rod-building-glossary/#term-running-guide"],
    ],
    "what-guides-work-for-a-spiral-wrapped-rod":[
      ["what a spiral-wrapped casting rod is", "/knowledge/what-is-a-spiral-wrapped-casting-rod/"],
      ["what builders mean by an offset stripper guide", "/knowledge/what-is-an-offset-stripper-guide/"],
      ["left or right spiral orientation", "/knowledge/how-do-i-choose-left-or-right-spiral-orientation/"],
      ["Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)", "https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["spiral wrap", "/knowledge/rod-building-glossary/#term-spiral-wrap"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
      ["where a spiral transition finishes", "/knowledge/where-should-a-spiral-wrap-transition-finish/"],
    ],
    "recording-a-rod-tip-repair":[
      ["choosing a tip-top guide", "/knowledge/how-do-i-select-a-tip-top-guide/"],
      ["when to replace a rod part instead of repairing it", "/knowledge/when-is-replacement-better-than-repair/"],
      ["what rod guide size numbers mean", "/knowledge/what-does-guide-size-numbering-mean/"],
      ["documenting a repair before starting", "/knowledge/how-do-i-document-a-repair-before-starting/"],
      ["K-Labs tip replacement guide", "https://klabs.co.nz/how-to-replace-a-damaged-rod-tip-step-by-step-guide/"],
      ["Mud Hole: replacing a tip-top", "https://mudhole.com/blogs/tips-tricks/6-simple-steps-to-replace-a-tip-top"],
      ["K-Labs: Rod Revival repair service", "https://klabs.co.nz/revival/"],
    ],
    "why-does-a-rod-bend-unevenly":[
      ["power and action", "/knowledge/what-is-the-difference-between-rod-power-and-action/"],
      ["what static guide testing checks", "/knowledge/what-is-static-guide-testing/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["Orvis: how not to break your fly rod", "https://news.orvis.com/fly-fishing/classic-pro-tips-how-not-to-break-your-fly-rod"],
      ["Scott Fly Rods: care and maintenance (via Flyfish Europe)", "https://flyfisheurope.com/flyfisheurope/care-and-maintenance/2785"],
      ["CTS Fishing: rod repairs and warranty support", "https://ctsfishing.com/repairs/"],
      ["ferrule", "/knowledge/rod-building-glossary/#term-ferrule"],
    ],
    "why-does-thread-finish-crack-near-a-guide-foot":[
      ["Flex Coat’s tips page", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["replace a damaged guide ring", "/knowledge/can-i-replace-a-damaged-guide-ring/"],
      ["why guides crack or lose inserts", "/knowledge/why-do-guides-crack-or-lose-inserts/"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["guide foot", "/knowledge/rod-building-glossary/#term-guide-foot"],
      ["colour preserver", "/knowledge/rod-building-glossary/#term-colour-preserver"],
    ],
    "can-i-replace-a-damaged-guide-ring":[
      ["what guide size numbers mean", "/knowledge/what-does-guide-size-numbering-mean/"],
      ["how tight rod wrapping thread should be", "/knowledge/how-tight-should-rod-wrapping-thread-be/"],
      ["why thread finish cracks near a guide foot", "/knowledge/why-does-thread-finish-crack-near-a-guide-foot/"],
      ["Shimano Canada: FAQ (guide repairs)", "https://fishshopcanada.shimano.com/pages/shimano-faq"],
      ["Fuji: how to read product codes", "https://www.fujitackle.com/fujitackle/productcode/"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["Mud Hole: removing saltwater rod guides", "https://mudhole.com/blogs/tips-tricks/5-steps-to-remove-saltwater-fishing-rod-guides"],
      ["Mud Hole: replacing a tip-top", "https://mudhole.com/blogs/tips-tricks/6-simple-steps-to-replace-a-tip-top"],
    ],
    "how-do-i-select-a-tip-top-guide":[
      ["K-Labs damaged tip-top insert guide", "https://klabs.co.nz/how-to-replace-a-fishing-rod-tip/"],
      ["chapter 2 of the complete guide", "/knowledge/complete-rod-building-guide/blank-and-components/"],
    ],
    "how-do-i-avoid-bubbles-in-thread-finish":[
      ["how much epoxy finish to use", "/knowledge/how-much-epoxy-finish-should-i-use/"],
      ["Mud Hole’s help article", "https://help.mudhole.com/en-US/how-do-i-get-rid-of-bubbles-in-my-finish-114449"],
      ["Mud Hole’s article on heat and thread finish", "https://mudhole.com/blogs/tips-tricks/heat-on-thread-finish-smart-tool-or-recipe-for-failure"],
      ["troubleshooting uneven guide-wrap finish", "/knowledge/how-do-i-troubleshoot-an-uneven-guide-wrap-finish/"],
      ["why thread finish turns cloudy", "/knowledge/why-does-thread-finish-turn-cloudy/"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["Mud Hole: removing bubbles from finish", "https://help.mudhole.com/en-US/how-do-i-get-rid-of-bubbles-in-my-finish-114449"],
      ["Mud Hole: heat on thread finish", "https://mudhole.com/blogs/tips-tricks/heat-on-thread-finish-smart-tool-or-recipe-for-failure"],
      ["guide foot", "/knowledge/rod-building-glossary/#term-guide-foot"],
      ["chapter 9 of the complete guide", "/knowledge/complete-rod-building-guide/thread-finish/"],
    ],
    "how-much-epoxy-finish-should-i-use":[
      ["what causes finish sagging on guide wraps", "/knowledge/what-causes-finish-sagging-on-guide-wraps/"],
      ["thread finish chapter of the complete guide", "/knowledge/complete-rod-building-guide/thread-finish/"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Flex Coat: rod wrapping finish tips", "https://flexcoat.com/blogs/using-flex-coat-finish/rod-wrapping-finish-tips"],
      ["Flex Coat: rod wrapping finish", "https://flexcoat.com/products/flex-coat-rod-wrapping-finish"],
      ["ProKöte instructions (PDF)", "https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE.pdf"],
      ["ProKöte High Build instructions (PDF)", "https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE-highbuild.pdf"],
      ["hook keeper", "/knowledge/rod-building-glossary/#term-hook-keeper"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "comparing-solid-and-tubular-carbon-blanks":[
      ["choosing a tip-top guide", "/knowledge/how-do-i-select-a-tip-top-guide/"],
      ["what blank recovery speed describes", "/knowledge/what-does-blank-recovery-speed-mean/"],
      ["graphite versus fibreglass blanks", "/knowledge/what-is-the-difference-between-graphite-and-fibreglass-blanks/"],
      ["comparing fast and moderate rod blanks", "/knowledge/how-do-i-compare-fast-and-moderate-action-blanks/"],
      ["solid and hollow carbon article", "https://klabs.co.nz/solid-carbon-vs-hollow-carbon-nz/"],
      ["CTS: blank technology, internal ferrules and helix core", "https://ctsfishing.com/technology/"],
      ["K-Labs: carbon tonnage explained", "https://klabs.co.nz/carbon-tonnage-24t-30t-36t-explained-nz/"],
      ["hoop strength", "/knowledge/rod-building-glossary/#term-hoop-strength"],
    ],
    "how-do-i-prevent-guide-feet-showing-through-thread-wraps":[
      ["why thread wraps have gaps", "/knowledge/why-do-thread-wraps-have-gaps/"],
      ["how tight rod wrapping thread should be", "/knowledge/how-tight-should-rod-wrapping-thread-be/"],
      ["Fuji: EZ thread (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2022/11/2022_ez_01.pdf"],
      ["Flex Coat: measuring and mixing", "https://flexcoat.com/blogs/using-flex-coat-finish/measuring-and-mixing"],
      ["Mud Hole: epoxy finish mixing, applying and curing", "https://help.mudhole.com/en-US/epoxy-finish-5014516"],
      ["guide foot", "/knowledge/rod-building-glossary/#term-guide-foot"],
      ["colour preserver", "/knowledge/rod-building-glossary/#term-colour-preserver"],
    ],
    "how-do-i-estimate-time-for-a-rod-repair":[
      ["how to quote a rod repair", "/knowledge/how-do-i-quote-a-rod-repair/"],
      ["how to document a repair before starting", "/knowledge/how-do-i-document-a-repair-before-starting/"],
      ["can a damaged guide ring be replaced", "/knowledge/can-i-replace-a-damaged-guide-ring/"],
      ["how long to wait before fishing a newly finished rod", "/knowledge/how-long-should-i-wait-before-using-a-newly-finished-rod/"],
      ["ProKöte instructions (PDF)", "https://cdn.shopify.com/s/files/1/0275/1342/1957/files/PROKOTE.pdf"],
      ["Flex Coat: tip top adhesive", "https://flexcoat.com/products/tip-top-adhesive"],
      ["business.govt.nz: how to prepare a quote", "https://www.business.govt.nz/browse-our-resource-library/tips-for-tradies/how-to-prepare-a-quote"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "how-should-i-compare-component-cost-and-selling-price":[

    ],
    "what-are-checks-and-trim-rings-used-for":[
      ["what a winding check does on a fishing rod", "/knowledge/what-is-a-winding-check/"],
      ["choosing the correct reel seat size", "/knowledge/how-do-i-choose-the-correct-reel-seat-size/"],
      ["what reel-seat arbors do", "/knowledge/what-are-reel-seat-arbors-and-why-are-they-used/"],
      ["planning a split-grip rod handle", "/knowledge/how-do-i-plan-a-split-grip-layout/"],
      ["Fuji: metal parts, winding checks and seat rings (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_metalparts.pdf"],
      ["Fuji: DPS spinning pipe seat specifications (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf"],
      ["chapter 6 of the complete guide", "/knowledge/complete-rod-building-guide/handle-assembly/"],
    ],
    "how-do-i-determine-guide-spacing-on-a-spinning-rod":[
      ["What the KR concept guide system is", "/knowledge/what-is-the-kr-concept-guide-system/"],
      ["how reel size affects spinning guide placement", "/knowledge/how-does-reel-size-influence-spinning-guide-placement/"],
      ["guides for braid and leader knots", "/knowledge/how-do-i-select-guides-for-braid-and-leader-knots/"],
      ["K-Labs’ softbait guide layout", "https://klabs.co.nz/softbait-guide-layout-nz/"],
      ["guide spacing articles", "https://klabs.co.nz/fishing-rod-guide-spacing-nz/"],
      ["How to measure guide positions", "/knowledge/how-should-i-measure-guide-positions/"],
      ["guide placement chapter", "/knowledge/complete-rod-building-guide/guide-selection-and-placement/"],
      ["Fuji’s MC chart", "/knowledge/fuji-mc-guides/"],
      ["Fuji: reference guide specifications 2023 (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/01_intro.pdf"],
      ["choke point", "/knowledge/rod-building-glossary/#term-choke-point"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["new guide concept", "/knowledge/rod-building-glossary/#term-new-guide-concept-ngc"],
    ],
    "what-is-an-offset-stripper-guide":[
      ["what guides work for a spiral-wrapped rod", "/knowledge/what-guides-work-for-a-spiral-wrapped-rod/"],
      ["choosing left or right spiral orientation", "/knowledge/how-do-i-choose-left-or-right-spiral-orientation/"],
      ["Tom Kirkman, RodMaker Magazine: The Simple Spiral revisited (PDF)", "https://www.rodmakermagazine.com/wp-content/uploads/2025/06/simplespiral.pdf"],
      ["butt guide", "/knowledge/rod-building-glossary/#term-butt-guide"],
      ["spiral wrap", "/knowledge/rod-building-glossary/#term-spiral-wrap"],
      ["tip-top", "/knowledge/rod-building-glossary/#term-tip-top"],
    ],
    "how-do-i-document-a-repair-before-starting":[
      ["estimating time for a rod repair", "/knowledge/how-do-i-estimate-time-for-a-rod-repair/"],
      ["how to quote a rod repair", "/knowledge/how-do-i-quote-a-rod-repair/"],
      ["running guide", "/knowledge/rod-building-glossary/#term-running-guide"],
    ],
    "how-do-i-choose-the-correct-reel-seat-size":[
      ["what reel-seat arbors do", "/knowledge/what-are-reel-seat-arbors-and-why-are-they-used/"],
      ["measuring a blank diameter accurately", "/knowledge/how-do-i-measure-a-blank-s-diameter-accurately/"],
      ["choosing an exposed-blank reel seat", "/knowledge/should-i-use-an-exposed-blank-reel-seat/"],
      ["why a reel loosens in its seat", "/knowledge/why-does-my-reel-loosen-in-the-seat/"],
      ["Fuji: DPS spinning pipe seat specifications (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf"],
      ["Fuji: SKSS and SKTS skeleton reel seats (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_SKSS_SKTS.pdf"],
      ["reel foot", "/knowledge/rod-building-glossary/#term-reel-foot"],
      ["chapter 2 of the complete guide", "/knowledge/complete-rod-building-guide/blank-and-components/"],
    ],
    "how-should-i-choose-a-blank-length":[
      ["K-Labs softbait rod length guide", "https://klabs.co.nz/softbait-rod-length-nz/"],
      ["action", "/knowledge/rod-building-glossary/#term-action"],
    ],
    "should-i-use-an-exposed-blank-reel-seat":[
      ["choosing the correct reel seat size", "/knowledge/how-do-i-choose-the-correct-reel-seat-size/"],
      ["planning a split-grip rod handle", "/knowledge/how-do-i-plan-a-split-grip-layout/"],
      ["why a reel loosens in its seat", "/knowledge/why-does-my-reel-loosen-in-the-seat/"],
      ["Fuji: SKSS and SKTS skeleton reel seats (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_SKSS_SKTS.pdf"],
      ["Fuji: DPS spinning pipe seat specifications (Japanese, PDF)", "https://www.fujitackle.com/cms-fuji/wp-content/uploads/2023/04/2023_DPS.pdf"],
      ["reel foot", "/knowledge/rod-building-glossary/#term-reel-foot"],
    ],
    "how-should-i-measure-guide-positions":[
      ["guide spacing on a spinning rod", "/knowledge/how-do-i-determine-guide-spacing-on-a-spinning-rod/"],
      ["Studio demonstration", "/?demo"],
      ["chapter 7 of the complete guide", "/knowledge/complete-rod-building-guide/guide-selection-and-placement/"],
    ],
    "how-to-practise-wrapping-a-rod-guide":[
      ["complete rod-building guide", "/knowledge/complete-rod-building-guide/guide-thread-wrapping/"],
      ["chapter 8 of the complete guide", "/knowledge/complete-rod-building-guide/guide-thread-wrapping/"],
    ],
    "how-do-i-use-a-grip-wrap-calculator":[
      ["checking a printed wrap template", "/knowledge/how-do-i-verify-a-printed-wrap-template-is-to-scale/"],
    ],

  });
  // A glossary term links once per article, in the first paragraph that uses it; other links appear wherever their label does.
  const GLOSSARY_TERM_LINK=/^\/knowledge\/rod-building-glossary\/#term-/;
  const glossaryFirstUse=new Map();
  function firstParagraphWith(articleId,label){
    const key=`${articleId}\u0000${label}`;
    if(!glossaryFirstUse.has(key)){
      const article=all.find((a)=>a.id===articleId)||ARTICLES.find((a)=>a.id===articleId);
      const block=article?article.sections.flatMap((s)=>s.blocks).find((b)=>b.type==='p'&&b.text.includes(label)):null;
      glossaryFirstUse.set(key,block||null);
    }
    return glossaryFirstUse.get(key);
  }
  // A glossary term links once per article, at its first use. Pass the block itself and first use is decided by
  // identity, so two paragraphs with the same text cannot both carry the link; with text alone it falls back to text.
  function articleParagraph(articleId,text,block){
    let parts=[{text}];
    for(const [label,href] of ARTICLE_LINKS[articleId]||[]){
      const term=GLOSSARY_TERM_LINK.test(href);
      const first=term?firstParagraphWith(articleId,label):null;
      if(term&&(block?first!==block:!first||first.text!==text))continue;
      let linked=false;
      parts=parts.flatMap((part)=>{
        const start=part.href||(term&&linked)?-1:part.text.indexOf(label);
        if(start>=0)linked=true;
        if(start<0)return [part];
        return [{text:part.text.slice(0,start)},{text:label,href},{text:part.text.slice(start+label.length)}];
      });
    }
    return parts;
  }
  // Same rule as the public pages (scripts/build-knowledge-pages.cjs), so in-app term links and public anchors agree.
  const termAnchor=(term)=>`term-${term.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}`;
  const IN_APP_LINK=/^\/knowledge\/([a-z0-9-]+)\/(?:#((?:term-)?[a-z0-9-]+))?$/;
  // A link to another Knowledge Base article opens it in the reader, which works offline (the service worker does not
  // serve the public /knowledge/ pages) and keeps Back returning to the article the reader came from. Other links,
  // such as guide chapters and outside sources, stay ordinary links.
  function routeInApp(host,link,href,here){
    const match=IN_APP_LINK.exec(href||'');
    const target=match&&all.find((a)=>a.id===match[1]);
    if(!target)return;
    link.setAttribute('data-knowledge-link',target.id);
    link.addEventListener('click',(event)=>{
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.button)return;
      event.preventDefault();
      if(target.id===here.articleId&&match[2]){scrollToAnchor(host,match[2]);return;}
      show(host,{view:'article',articleId:target.id,from:here,anchor:match[2]||''});
    });
  }
  function scrollToAnchor(host,id){
    const node=host.querySelector(`[id="${id}"]`);
    if(!node)return false;
    try{node.scrollIntoView({block:'start'});}catch{}
    return true;
  }
  function renderArticle(host,state,body){
    const article=all.find((a)=>a.id===state.articleId);
    if(!article){show(host,{view:'home'});return;}
    const from=state.from||{view:'home'};
    const here={view:'article',articleId:article.id,from:state.from||null};
    const backLabel=from.view==='article'?'Previous article':from.view==='category'?(CATEGORIES.find((c)=>c.id===from.categoryId)||{title:'Knowledge Base'}).title:(from.query?'Results':'Knowledge Base');
    body.appendChild(backButton(backLabel,()=>show(host,from)));
    const doc=el('article','knowledge-article');
    doc.setAttribute('data-knowledge-reader',article.id);
    doc.appendChild(el('p','knowledge-article__kicker',`${categoryOf(article).title} · ${readMinutes(article)} min read`));
    doc.appendChild(el('h4','knowledge-article__title',article.title));
    if(article.status!=='verified'){
      const draft=el('p','knowledge-article__draft');
      draft.setAttribute('data-knowledge-draft','');
      draft.appendChild(el('strong','','Draft · Unverified. '));
      draft.appendChild(document.createTextNode('Not yet reviewed by K-Labs. Do not rely on it for customer work.'));
      doc.appendChild(draft);
    }
    const brief=el('div','knowledge-article__brief');
    brief.appendChild(el('span','knowledge-article__label','In brief'));
    brief.appendChild(el('p','',article.summary));
    doc.appendChild(brief);
    for(const section of article.sections){
      const part=el('section','knowledge-article__section');
      if(section.id)part.id=section.id;
      part.appendChild(el('h5','knowledge-article__heading',section.heading));
      for(const block of section.blocks){
        if(block.type==='p'){
          const paragraph=el('p');
          for(const {text,href} of articleParagraph(article.id,block.text,block)){
            if(href){
              const link=el('a','knowledge-article__citation',text);
              link.href=href;
              routeInApp(host,link,href,here);
              paragraph.appendChild(link);
            }else paragraph.appendChild(document.createTextNode(text));
          }
          part.appendChild(paragraph);
        }
        else if(block.type==='subheading')part.appendChild(el('h6','knowledge-article__subheading',block.text));
        else if(block.type==='table'){
          const wrap=el('div',block.layout==='stack'?'knowledge-table knowledge-table--stack':'knowledge-table');
          wrap.tabIndex=0;
          wrap.setAttribute('role','region');
          wrap.setAttribute('aria-label',block.caption);
          const table=el('table');
          table.appendChild(el('caption','',block.caption));
          for(const [tag,rows] of [['thead',[block.columns]],['tbody',block.rows]]){
            const group=el(tag);
            for(const row of rows){
              const tr=el('tr');
              row.forEach((value,i)=>{
                const heading=tag==='thead'||i===0;
                const cell=el(heading?'th':'td','',value);
                if(heading)cell.scope=tag==='thead'?'col':'row';
                else cell.dataset.label=block.columns[i]||'';
                tr.appendChild(cell);
              });
              group.appendChild(tr);
            }
            table.appendChild(group);
          }
          wrap.appendChild(table);
          part.appendChild(wrap);
        }
        else if(block.type==='figure'){
          if(!/^\/assets\/knowledge\/[a-z0-9-]+\.svg$/.test(block.src||''))continue;
          const figure=el('figure','knowledge-figure');
          const img=el('img');
          img.src=block.src;
          img.alt=block.alt||'';
          img.width=Number(block.width)||720;
          img.height=Number(block.height)||360;
          img.loading='lazy';
          img.decoding='async';
          figure.appendChild(img);
          figure.appendChild(el('figcaption','',block.caption));
          part.appendChild(figure);
        }
        else if(block.type==='caution'){
          const caution=el('p','knowledge-article__caution');
          caution.appendChild(el('strong','','Caution. '));
          caution.appendChild(document.createTextNode(block.text));
          part.appendChild(caution);
        }else if(block.type==='glossary-index'){
          const nav=el('nav','knowledge-glossary-index');
          nav.setAttribute('aria-label','Glossary letters');
          for(const item of block.items){
            const link=el('a','',item.letter);
            link.href=`#${item.id}`;
            link.addEventListener('click',(event)=>{if(scrollToAnchor(host,item.id))event.preventDefault();});
            nav.appendChild(link);
          }
          part.appendChild(nav);
        }else if(block.type==='glossary'){
          const list=el('div','knowledge-glossary');
          for(const item of block.items){
            const entry=el('p','knowledge-glossary__entry');
            entry.id=termAnchor(item.term);
            const term=el('strong','',item.href?'':item.term);
            if(item.href&&/^\/knowledge\/[a-z0-9-]+\/(?:[a-z0-9-]+\/)?$/.test(item.href)){
              const link=el('a','knowledge-article__citation',item.term);
              link.href=item.href;
              routeInApp(host,link,item.href,here);
              term.appendChild(link);
            }else if(item.href)term.textContent=item.term;
            entry.appendChild(term);
            entry.appendChild(document.createTextNode(` — ${item.definition}`));
            list.appendChild(entry);
          }
          part.appendChild(list);
        }else{
          const list=el(block.type==='steps'?'ol':'ul',block.type==='steps'?'knowledge-article__steps':'knowledge-article__list');
          for(const item of block.items)list.appendChild(el('li','',item));
          part.appendChild(list);
        }
      }
      doc.appendChild(part);
    }
    const related=(article.related||[]).map((id)=>all.find((a)=>a.id===id)).filter(Boolean);
    if(related.length){
      const part=el('section','knowledge-article__section');
      part.appendChild(el('h5','knowledge-article__heading','Related'));
      const list=el('div','knowledge-related');
      for(const other of related){
        const card=el('button','knowledge-related__card',other.title);
        card.type='button';
        card.setAttribute('data-knowledge-article',other.id);
        card.addEventListener('click',()=>show(host,{view:'article',articleId:other.id,from}));
        list.appendChild(card);
      }
      part.appendChild(list);
      doc.appendChild(part);
    }
    body.appendChild(doc);
  }
  function render(host){
    const state=states.get(host);
    if(!state)return;
    const searchWrap=host.querySelector('[data-knowledge-search-wrap]');
    if(searchWrap)searchWrap.hidden=state.view==='article'||state.view==='category';
    const body=host.querySelector('[data-knowledge-body]');
    body.replaceChildren();
    const searching=state.view==='home' && state.query.trim();
    if(state.view==='article')renderArticle(host,state,body);
    else if(state.view==='category')renderCategory(host,state,body);
    else if(searching)renderResults(host,state,body);
    else renderHome(host,state,body);
  }
  function show(host,next){
    const state=states.get(host);
    if(!state)return;
    state.view=next.view||'home';
    state.categoryId=next.categoryId||'';
    state.articleId=next.articleId||'';
    state.from=next.from||null;
    state.anchor=next.anchor||'';
    if(next.view==='home')state.query=next.query!==undefined?next.query:'';
    const input=host.querySelector('[data-knowledge-search]');
    if(input && input.value!==state.query)input.value=state.query;
    render(host);
    if(state.anchor&&scrollToAnchor(host,state.anchor))return;
    const card=host.closest('.workshop-tool-card')||host;
    if(next.view!=='home' || next.scroll!==false){
      try{card.scrollIntoView({block:'start'});}catch{}
    }
  }
  // Local review: on this computer only (file:, localhost, 127.0.0.1, 0.0.0.0), Studio asks once for the git-ignored
  // drafts file. The live site never requests it, and it cannot be deployed because it is never committed.
  const LOCAL_DRAFTS='js/knowledge-drafts.local.js';
  function isLocalReviewHost(location){
    if(!location)return false;
    return location.protocol==='file:' || ['localhost','127.0.0.1','0.0.0.0'].includes(location.hostname);
  }
  let localDrafts=null;
  function loadLocalDrafts(){
    if(localDrafts)return localDrafts;
    const doc=typeof document!=='undefined'?document:null;
    if(!doc || !isLocalReviewHost(typeof location!=='undefined'?location:null)){localDrafts=Promise.resolve(0);return localDrafts;}
    localDrafts=new Promise((resolve)=>{
      const script=doc.createElement('script');
      script.src=LOCAL_DRAFTS;
      script.onload=()=>resolve(useDrafts(typeof window!=='undefined'?window.KLabsKnowledgeDrafts:[]));
      script.onerror=()=>resolve(0);
      doc.head.appendChild(script);
    });
    return localDrafts;
  }
  function mount(host){
    if(!host || states.has(host))return;
    loadLocalDrafts().then((count)=>{if(count && states.has(host))render(host);});
    states.set(host,{view:'home',query:'',categoryId:'',articleId:'',from:null});
    host.replaceChildren();
    const searchWrap=el('div','knowledge-search');
    searchWrap.setAttribute('data-knowledge-search-wrap','');
    const input=el('input','studio-components-shell__search knowledge-search__input');
    input.type='search';
    input.placeholder='Search the Knowledge Base';
    input.autocomplete='off';
    input.spellcheck=false;
    input.setAttribute('enterkeyhint','search');
    input.setAttribute('aria-label','Search the Knowledge Base');
    input.setAttribute('data-knowledge-search','');
    input.addEventListener('input',()=>{
      const state=states.get(host);
      state.query=input.value;
      state.view='home';
      render(host);
    });
    input.addEventListener('keydown',(event)=>{if(event.key==='Enter')input.blur();});
    searchWrap.appendChild(input);
    host.appendChild(searchWrap);
    const body=el('div','knowledge-body');
    body.setAttribute('data-knowledge-body','');
    host.appendChild(body);
    render(host);
  }
  function unmount(host){
    if(!host || !states.has(host))return;
    states.delete(host);
    host.replaceChildren();
  }
  function isMounted(host){
    return !!host && states.has(host);
  }
  return Object.freeze({CATEGORIES,ARTICLES,articles,useDrafts,isLocalReviewHost,normalise,search,readMinutes,articleParagraph,termAnchor,marked,mount,unmount,isMounted,show});
});

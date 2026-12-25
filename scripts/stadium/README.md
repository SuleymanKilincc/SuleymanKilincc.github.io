# The stadium

Everything behind `/showcase/santiago-bernabeu`: a model of the Santiago Bernabéu built from code, and
the light that Blender Cycles traces through it. The website only gets the packed result in
`public/showcase/bernabeu/`.

It is an independent model. It is not affiliated with or endorsed by Real Madrid C.F. and carries no
club crest or sponsor logo.

## Files

| File | What it does |
| --- | --- |
| `geo.py` | The whole stadium in plain numpy: bowl, seats, blocks and numbers, roof, screens, lights |
| `scene.py` | Turns it into a Blender scene with materials and lamps |
| `preview.py` | Path-traced stills from a few seats, to judge the model against photographs |
| `bake.py`, `extras.py`, `bake_all.sh` | Trace the light and store it per surface and per seat |
| `check_normals.py` | Checks that the surfaces face the right way |
| `export.py` | Packs model and light for the browser |

## Running it

Needs Blender 5.2 and a graphics card that Cycles can use (OptiX, about 25 minutes at 384 samples on
an RTX 4060). `export.py` runs in Blender's own Python, which has numpy.

```bash
SPP=384 scripts/stadium/bake_all.sh
"$BLENDER_DIR/5.2/python/bin/python.exe" scripts/stadium/export.py scripts/stadium/out/bake public/showcase/bernabeu
```

`scripts/stadium/out/` is not in git. Any change in `geo.py` that moves or adds surfaces, seats or lamps
needs a new bake. `poster.webp` and `share.jpg` are pictures taken from the finished viewer: in
development the engine is on `window.stadium`, and `stadium.snapshot(480)` returns a traced picture.

## Where the figures come from

| Figure | Source |
| --- | --- |
| Pitch 105 × 68 m, capacity 78,297 | StadiumDB: https://stadiumdb.com/stadiums/esp/nuevo_santiago_bernabeu |
| Capacity 83,186 | Wikipedia: https://en.wikipedia.org/wiki/Santiago_Bernab%C3%A9u_Stadium |
| Roof opening, trusses, structure | schlaich bergermann partner: https://www.sbp.de/en/project/real-madrid-stadium-santiago-bernabeu/ and Trimble: https://www.trimble.com/en/blog/construction/article/santiago-bernabeu-stadium-renovation-project |
| Block numbers and levels | Seatseven: https://seatseven.io/laliga/santiago-bernabeu/ |
| 360° screen, 6.5 m on the sides and 11 m at the ends | Real Madrid: https://realmadrid.com/en-US/news/club/latest-news/el-santiago-bernabeu-estrena-su-espectacular-videomarcador-360-21-04-2024 |

Row counts, row depths, slopes and the exact place of stairs and tunnels are not published. They are
fitted to photographs, so the model has 72,294 seats and a view can differ a little from the real one.

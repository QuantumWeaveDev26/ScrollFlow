const assert = require("node:assert/strict");
const fs = require("node:fs");
const T = require("../public/vendor/three-160.min.js");
const source = fs.readFileSync("src/lib/subjectMotion.ts", "utf8").split("`")[1];
const keys = Array.from({length: 13}, (_, i) => i ? [.04,0,.08,.1,.1] : [0,0,0,0,0]);
const draw = new Function("SCENE_KEYS", source + "\nreturn renderSubject;")(keys);
const subject = new T.Group();
const material = new T.MeshStandardMaterial({map: new T.Texture(), bumpMap: new T.Texture()});
subject.add(new T.Mesh(undefined, material), new T.Mesh(undefined, material));
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-9, a+" != "+b);
function check(fraction) {
  near(subject.scale.x, 1+.04*fraction);
  near(subject.scale.z, 1+.08*fraction);
  near(subject.rotation.y, .1*fraction);
  near(material.color.r, 1+.1*fraction);
  near(material.bumpScale, 1-.1*fraction);
}
for (const q of [0, 1, 1/24, 1, 1/24, 0]) {
  draw({render: () => check(Math.min(1,q*12))}, null, null, subject, q);
  check(0);
}
assert.throws(() => draw({render() {throw Error("interrupted");}}, null, null, subject, 1), /interrupted/);
check(0);
console.log("PASS interpolation, reverse scroll, shared materials and render failure");

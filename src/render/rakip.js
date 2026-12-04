// R08b: keşfedilmiş rakip kasabalarını çizer (binalar + sancak + toprak sınırı). Çekirdeği yalnız okur.
// Yeniden kurma yalnız rakipAnahtar değişince; malzeme/geometri paylaşılır. Seçim ışını bu grubu kullanmaz.
import * as THREE from 'three';
import { BINALAR } from '../data/binalar.js';
import { binaModeli, modeliTemizle } from './binalar.js';
import { rakipKasabaPlani, rakipAnahtar, rakipRengi } from './rakip_plan.js';

const BINA = Object.fromEntries(BINALAR.map((b) => [b.id, b]));
const SINIR_NOKTA = 48;
const DIREK_GEO = new THREE.CylinderGeometry(0.04, 0.05, 2.4, 6).translate(0, 1.2, 0);
const BAYRAK_GEO = new THREE.BoxGeometry(0.7, 0.42, 0.03).translate(0.35, 2.15, 0);
const DIREK_MAL = new THREE.MeshLambertMaterial({ color: 0x5b4632 });

export class RakipCizim {
  // modelKur: test için değiştirilebilir (varsayılan binaModeli)
  constructor(grup, { modelKur = binaModeli, temizle = modeliTemizle, lodAl = () => 0 } = {}) {
    this.grup = grup;
    this.modelKur = modelKur;
    this.temizle = temizle;
    this.lodAl = lodAl;
    this.anahtar = null;
    this.bayrakMal = new Map(); // renk → malzeme
    this.cizgiMal = new Map();
    this.kurulum = 0;
  }

  malzeme(harita, renk, yap) {
    if (!harita.has(renk)) harita.set(renk, yap());
    return harita.get(renk);
  }

  // LOD değişince sahne çağırır; bir sonraki guncelle yeniden kurar.
  gecersizKil() { this.anahtar = null; }

  // Dönüş: yeniden kurulduysa true.
  guncelle(d) {
    const rakipler = d.rakipler || [];
    const anahtar = rakipAnahtar(rakipler);
    if (anahtar === this.anahtar) return false;
    this.anahtar = anahtar;
    this.temizleHepsi();
    for (const r of rakipler) {
      if (!r.kesfedildi) continue;
      const kasaba = new THREE.Group();
      kasaba.name = r.id;
      for (const p of rakipKasabaPlani(r, d)) {
        const t = BINA[p.id];
        const model = this.modelKur({ uid: `${r.id}:${p.id}:${p.x},${p.y}`, id: p.id, x: p.x, y: p.y, seviye: 1 },
          { isi: null }, { lod: this.lodAl() });
        model.position.set(p.x + t.boyut[0] / 2, 0, p.y + t.boyut[1] / 2);
        if (!model.userData?.sprite && t.tur !== 'merkez' && ((p.x * 7 + p.y * 13) & 1)) model.rotation.y = Math.PI / 2;
        model.userData.rakip = r.id;
        kasaba.add(model);
      }
      const renk = rakipRengi(r.id);
      const direk = new THREE.Mesh(DIREK_GEO, DIREK_MAL);
      const bayrak = new THREE.Mesh(BAYRAK_GEO,
        this.malzeme(this.bayrakMal, renk, () => new THREE.MeshLambertMaterial({ color: renk, side: THREE.DoubleSide })));
      for (const m of [direk, bayrak]) { m.position.set(r.merkez.x + 1.5, 0, r.merkez.y - 1.5); m.castShadow = true; m.userData.paylasimli = true; }
      kasaba.add(direk, bayrak);
      const pts = [];
      for (let i = 0; i < SINIR_NOKTA; i++) {
        const a = (i / SINIR_NOKTA) * Math.PI * 2;
        pts.push(new THREE.Vector3(r.merkez.x + 0.5 + Math.cos(a) * r.toprak, 0.6, r.merkez.y + 0.5 + Math.sin(a) * r.toprak));
      }
      const cizgi = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),
        this.malzeme(this.cizgiMal, renk, () => new THREE.LineBasicMaterial({ color: renk, transparent: true, opacity: 0.75, depthTest: false })));
      cizgi.renderOrder = 7;
      cizgi.userData.sinir = true;
      kasaba.add(cizgi);
      this.grup.add(kasaba);
    }
    this.kurulum++;
    return true;
  }

  temizleHepsi() {
    for (const kasaba of [...this.grup.children]) {
      for (const c of [...kasaba.children]) {
        if (c.userData.sinir) c.geometry.dispose();
        else if (!c.userData.paylasimli) this.temizle(c);
      }
      this.grup.remove(kasaba);
    }
  }
}

// 1. Find the Masatomo mod instance safely at top-level load
const masatomoMod = Vars.mods.locateMod("masatomo");

// 2. Attempt to load Masatomo's internal resonance script if exposed in its scripts folder
let masatomoResonance = null;
if (masatomoMod != null && masatomoMod.root != null) {
    let scriptsDir = masatomoMod.root.child("scripts");
    if (scriptsDir.exists()) {
        // Search Masatomo's scripts folder for any file named *resonance*
        scriptsDir.walk(file => {
            if (masatomoResonance == null && !file.isDirectory() && file.name().toLowerCase().includes("resonance")) {
                try {
                    let relPath = file.pathWithoutExtension().replace(/^.*scripts\//, "");
                    masatomoResonance = require("masatomo/" + relPath);
                } catch (e) {
                    // Ignore if script is not a CommonJS module
                }
            }
        });
    }
}

// 3. Register the sandbox Resonance Source block at top-level (prevents startup crash)
const resonanceSource = extend(HeatProducer, "resonance-source", {
    heatOutput: 10000,
    warmupRate: 1,
    rotateDraw: false,
    update: true,
    solid: true,
    size: 1,
    health: 10000,
    buildVisibility: BuildVisibility.sandboxOnly,
    category: Category.power,
    localizedName: "Resonance Source",
    description: "Infinitely outputs Masatomo Resonance heat. Sandbox only.",
    alwaysUnlocked: true,

    // Output heat on all 4 sides regardless of rotation
    calculateHeat(sideHeat) {
        return this.heatOutput;
    }
});

// 4. Sync with Masatomo's Resonance blocks once all mods finish loading
let sampleResonanceBlock = null;
Events.on(ClientLoadEvent, () => {
    Vars.content.blocks().each(b => {
        if (b.minfo && b.minfo.mod && b.minfo.mod.name.toLowerCase() == "masatomo") {
            let n = b.name.toLowerCase();
            if (n.includes("resonance") && sampleResonanceBlock == null) {
                sampleResonanceBlock = b;
            }
        }
    });
});

// 5. Output maximum Resonance heat every tick to all connected Masatomo blocks/conduits
resonanceSource.buildType = () => extend(HeatProducer.HeatProducerBuild, resonanceSource, {
    updateTile() {
        this.super$updateTile();
        this.heat = 10000;

        // If Masatomo's loaded module provides an update/transfer helper, invoke it
        if (masatomoResonance != null && typeof masatomoResonance.update === "function") {
            try { masatomoResonance.update(this); } catch (e) {}
        }

        // Push heat & resonance values to all adjacent Masatomo blocks
        if (this.proximity) {
            this.proximity.each(other => {
                if (other.heat !== undefined) other.heat = 10000;
                if (other.resonance !== undefined) other.resonance = 10000;
                if (typeof other.handleHeat === "function") {
                    try { other.handleHeat(10000); } catch (e) {}
                }
            });
        }
    },

    heatFrac() {
        return 1;
    }
});

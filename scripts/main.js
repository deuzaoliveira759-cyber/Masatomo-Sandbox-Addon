// 1. Use a HeatProducer base (Erekir-style) or basic Block so it does NOT act like standard electric power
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
    description: "Infinitely outputs Resonance. Sandbox only.",
    alwaysUnlocked: true,

    // Override heat output so it outputs on ALL 4 sides without needing rotation
    calculateHeat(sideHeat) {
        return this.heatOutput;
    }
});

// 2. Dynamically detect how Masatomo's own blocks transfer Resonance once all mods finish loading
let masatomoResonanceLiquid = null;
let resonanceField = null;
let resonanceMethod = null;

Events.on(ClientLoadEvent, () => {
    // Check if Masatomo registered Resonance as a custom Liquid
    Vars.content.liquids().each(liq => {
        if (liq.name.toLowerCase().includes("resonance")) {
            masatomoResonanceLiquid = liq;
        }
    });

    // Enable liquid output automatically if Resonance is a liquid in Masatomo
    if (masatomoResonanceLiquid != null) {
        resonanceSource.hasLiquids = true;
        resonanceSource.outputsLiquid = true;
        resonanceSource.liquidCapacity = 1000;
    }

    // Inspect an existing Masatomo Resonance block to find its exact JS variable/method name
    Vars.content.blocks().each(b => {
        if (b.minfo && b.minfo.mod && b.minfo.mod.name.toLowerCase() == "masatomo") {
            if (b.name.toLowerCase().includes("resonance")) {
                let sampleBuild = b.newBuilding();
                for (let key in sampleBuild) {
                    let low = key.toLowerCase();
                    if (low.includes("reson") || low.includes("energy") || low.includes("flux")) {
                        if (typeof sampleBuild[key] === "number") {
                            resonanceField = key;
                        } else if (typeof sampleBuild[key] === "function" && (low.startsWith("add") || low.startsWith("set") || low.startsWith("give"))) {
                            resonanceMethod = key;
                        }
                    }
                }
            }
        }
    });
});

// 3. Apply the detected Resonance transfer every tick to adjacent Masatomo blocks
resonanceSource.buildType = () => extend(HeatProducer.HeatProducerBuild, resonanceSource, {
    updateTile() {
        this.super$updateTile();
        this.heat = 10000;

        // If Resonance is a liquid, keep full and dump to all neighbors
        if (masatomoResonanceLiquid != null && this.liquids != null) {
            this.liquids.add(masatomoResonanceLiquid, 1000);
            this.dumpLiquid(masatomoResonanceLiquid);
        }

        // Feed adjacent blocks using Masatomo's exact detected property or setter method
        if (this.proximity) {
            this.proximity.each(other => {
                if (resonanceMethod != null) {
                    try { other[resonanceMethod](10000); } catch (e) {}
                }
                if (resonanceField != null && other[resonanceField] !== undefined) {
                    other[resonanceField] = 10000;
                }
            });
        }
    }
});

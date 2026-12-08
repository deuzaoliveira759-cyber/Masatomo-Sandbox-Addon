// 1. Register the block during content loading (NOT ClientLoadEvent)
Events.on(ContentInitEvent, () => {
    let targetClass = null;

    // 2. Find an existing Masatomo resonance block to safely get its exact Java class
    Vars.content.blocks().each(b => {
        if (b.minfo && b.minfo.mod && b.minfo.mod.name == "masatomo") {
            let name = b.name.toLowerCase();
            if (name.includes("resonance") && !targetClass) {
                targetClass = b.getClass();
            }
        }
    });

    // Fallback to HeatProducer if Masatomo uses heat/standard blocks
    if (targetClass == null) {
        targetClass = HeatProducer;
    }

    // 3. Create the sandbox source block safely
    const resonanceSource = extend(targetClass, "resonance-source", {
        updateTile() {
            this.super$updateTile();
            // Safely fill common resonance/heat/power fields if they exist on the tile
            if (this.resonance !== undefined) this.resonance = 1000000;
            if (this.heat !== undefined) this.heat = 1000000;
            if (this.power) this.power.status = 1;
        }
    });

    resonanceSource.localizedName = "Resonance Source";
    resonanceSource.description = "Generates infinite resonance. Sandbox only.";
    resonanceSource.size = 1;
    resonanceSource.health = 10000;
    resonanceSource.buildVisibility = BuildVisibility.sandboxOnly;
    resonanceSource.category = Category.power;
    resonanceSource.alwaysUnlocked = true;
});

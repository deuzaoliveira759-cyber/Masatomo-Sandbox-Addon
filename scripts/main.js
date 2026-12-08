Events.on(ClientLoadEvent, () => {
    // Replace 'masatomo.world.blocks...' with the actual package path from Masatomo's source code
    const ResonanceBlock = Packages.masatomo.world.blocks.power.ResonanceBlock; 

    const resonanceSource = extend(ResonanceBlock, "resonance-source", {
        // Override updateTile to constantly supply maximum resonance
        updateTile() {
            this.super$updateTile();
            // Adjust the field/method name below to match Masatomo's resonance variable (e.g., this.resonance, this.currentResonance)
            this.resonance = 1000000; 
        }
    });

    resonanceSource.localizedName = "Resonance Source";
    resonanceSource.description = "Generates infinite resonance. Sandbox only.";
    resonanceSource.size = 1;
    resonanceSource.health = 10000;
    resonanceSource.hasPower = true;
    resonanceSource.outputsPower = true;
    resonanceSource.buildVisibility = BuildVisibility.sandboxOnly;
    resonanceSource.category = Category.power;
});

const defaultPresets = {
  default: { widths: [300, 800, 1200] },
};

export function resolveConfigsWithPresets(pluginConfig: {
  presets?: Record<string, { widths: number[] }>;
}) {
  // use provided presets or use defaults above
  const presets = pluginConfig?.presets || defaultPresets;

  // this is the custom resolveConfigs function
  return function (config: [string, string[]][]) {
    console.log("IMPORT", config);

    // look for 'mysite' in the import name
    const mysite_config = config.find(([key]) => key === "mysite");
    if (mysite_config) {
      // get the preset if specified
      const [, [value]] = mysite_config;
      // see if there is a custom preset specified, eg: mysite=mypreset, or use default
      const preset_name = value.trim().length ? value.trim() : "default";
      // fall back to default preset if one given doesn't exist
      const preset = presets[preset_name] || defaultPresets.default;

      // map preset widths to
      const widths = preset.widths;
      return widths.map((width: number) => ({
        width,
        webp: "",
      }));
    }
    // else return undefined and default resolveConfigs will be called
  };
}

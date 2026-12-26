const scenes:Record<string,string>={};
function registerScene(scene:string,keys:string){
  keys.split(" ").forEach(key=>{scenes[key]=scene});
}
registerScene("balloon","barometric-formula isothermal-atmosphere homogeneous-height baric-step laplace-formula pressure-to-sea barometric-gas-distribution");
registerScene("piston","ideal-gas composition-gas dry-air-state state-equation air-density boltzmann-equation air-density-particles");
registerScene("dew","relative-humidity hygro dew-point magnus absolute-humidity specific-humidity mixing-ratio water-vapor-state moist-air-state clausius-clapeyron");
registerScene("tower","wind-profile log-wind-profile mixing-length k-coefficient turbulence-coefficient friction-velocity");
registerScene("ray","snell");
registerScene("fall","stokes stokes-velocity sutherland");
registerScene("haze","visibility-koschmieder fog-visibility");
registerScene("sunbeam","solar-flux flux-horizontal-surface mass-atmosphere extinction bouguer-lambert bouguer-formula transparency-coefficient lambert-bouguer optical-thickness");
registerScene("chemistry-transport","diffusion-equation gaussian-plume dispersion advection-upwind advection-central");
registerScene("primitive-isobaric","geostrophic-wind");
registerScene("baroclinic-quasigeostrophic","thermal-wind dynamics-wind jet-stream");
registerScene("primitive-sigma","sigma-coordinate sigma");
registerScene("reynolds-number","reynolds");
registerScene("continuity","continuity-equation");
registerScene("bernoulli","theory-bernoulli");
export default scenes;

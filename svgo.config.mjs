// Applied at build time to every source SVG. The sources in icons/ stay as
// drawn; the packages ship the optimised copies. Three decimals is a
// thousandth of a pixel at these sizes.
export default {
  multipass: true,
  floatPrecision: 3,
  js2svg: { pretty: true, indent: 2 },
  plugins: ['preset-default']
}

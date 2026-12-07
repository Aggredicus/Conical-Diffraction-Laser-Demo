# Conical Diffraction Laser Demo

**[Open the interactive Conical Diffraction Laboratory](https://aggredicus.github.io/Conical-Diffraction-Laser-Demo/)**

[Source code](index.html) · [License](LICENSE) · [Pages settings](https://github.com/Aggredicus/Conical-Diffraction-Laser-Demo/settings/pages)

> The link above is the intended GitHub Pages address. It becomes available after the initial changes are merged and Pages is configured to publish from main.

An interactive, dependency-free laboratory for exploring how a laser scattered by a rotating metallic cross produces straight diffraction spikes, curved arcs, and nearly circular rings. Rotate the wire by an angle θ and discover the relationship between wavevector conservation, cylindrical symmetry, conic sections, and diffraction.

## Quick start

1. Open the demo, or download [index.html](index.html) and open it in a modern browser. No installation, server, API key or network connection is required for simulation.
2. Choose **Cross** to set θ = 0°, **Parabola** for −45°, or either ring preset for ±75°.
3. Drag the angle slider or click **Animate θ**. Adjust screen half-width to keep the curve in view.
4. Toggle **Second wire** to isolate the rotating wire. Toggle **Direct beam** to distinguish the incident beam from scattering.
5. Reduce the reflection contribution and zoom in near the origin to examine the diffraction fringes; increase it to explore the broad ring.
6. Use **Save pattern PNG** to export the displayed screen. Expand **Geometry checks** to see the built-in numerical verification.

## Physics lesson

### 1. The experimental geometry

Imagine two straight, thin, opaque cylindrical wires crossing at the origin. A monochromatic laser travels along the positive z-axis. The vertical wire remains parallel to y while the horizontal wire rotates about y. A flat observation screen is perpendicular to the beam at z = L.

The angle convention is important: θ is the signed tilt *away from the plane perpendicular to the beam*, not the angle between the wire and beam.

| Symbol | Meaning | Units |
|---|---|---|
| θ | Signed tilt of rotating wire | degrees in UI; radians in equations |
| φ | Azimuth around scattering cone | radians |
| λ | Vacuum wavelength (air approximated as vacuum) | m |
| d | Wire diameter | m |
| w | Gaussian illumination radius parameter | m |
| L | Axial distance to the screen | m |
| X, Y | Screen coordinates relative to direct beam | m |
| k | Wave number, 2π/λ | rad/m |

The rotating wire's unit axis and incident unit direction are

$$
\mathbf u=(\cos\theta,0,\sin\theta),\qquad
\mathbf s_0=(0,0,1).
$$

The vertical wire has axis $(0,1,0)$. At θ = 0°, the rotating wire lies along x. At ±90° it is parallel to the laser; the infinitely long, side-illuminated cylinder approximation becomes unsuitable for a real finite wire.

### 2. Why the scattering is confined to a cone

An ideal infinitely long uniform cylinder is invariant under translations along its axis. Consider the incident wave $\exp(i\mathbf k_i\cdot\mathbf r)$ and an outgoing wave $\exp(i\mathbf k_s\cdot\mathbf r)$. Integrating a uniform scattering amplitude along the wire introduces a factor proportional to

$$
\int_{-\infty}^{\infty}
e^{i(\mathbf k_i-\mathbf k_s)\cdot\mathbf u\,\ell}\,d\ell
=2\pi\delta((\mathbf k_i-\mathbf k_s)\cdot\mathbf u).
$$

Thus the longitudinal component of the wavevector must be conserved. In elastic scattering in the same medium, the wave number is also conserved:

$$
\mathbf k_s\cdot\mathbf u=\mathbf k_i\cdot\mathbf u,\qquad
|\mathbf k_s|=|\mathbf k_i|=k.
$$

Writing $\mathbf k_s=k\mathbf s$ gives

$$
\boxed{\mathbf s\cdot\mathbf u=\sin\theta,\qquad |\mathbf s|=1.}
$$

The first equation is a plane in direction space; the second is a unit sphere. Their intersection is a circle. Rays from the origin through this circle form a cone. The cone half-angle, measured from the appropriate signed wire axis, is

$$
\alpha=90^\circ-|\theta|.
$$

At θ = 0° this cone degenerates into a plane perpendicular to the wire. The same axial conservation constrains ideal specular reflection from a circular cylinder: its surface normals are perpendicular to the wire axis, so reflection cannot change the axial wavevector component. Geometry alone does not tell us the intensity or whether reflection or diffraction dominates.

### 3. Parameterize the outgoing wave

Define an orthonormal transverse basis

$$
\mathbf v=(-\sin\theta,0,\cos\theta),\qquad
\mathbf e_y=(0,1,0).
$$

Then every allowed outgoing direction can be written as

$$
\mathbf s(\theta,\phi)=\sin\theta\,\mathbf u+
\cos\theta(\cos\phi\,\mathbf v+\sin\phi\,\mathbf e_y).
$$

Expanding gives the equations implemented in the simulator:

$$
\begin{aligned}
s_x&=\sin\theta\cos\theta(1-\cos\phi),\\
s_y&=\cos\theta\sin\phi,\\
s_z&=\sin^2\theta+\cos^2\theta\cos\phi.
\end{aligned}
$$

The direction at φ = 0 is always the original beam direction. The hidden azimuth can equally be encoded by the complex unit oscillator $e^{i\phi}=\cos\phi+i\sin\phi$. This is a representation of ordinary three-dimensional geometry, not evidence for extra spatial dimensions.

### 4. Project the cone onto a screen

Only rays with $s_z>0$ reach a downstream screen. A ray $\mathbf r=t\mathbf s$ intersects z = L at $t=L/s_z$. Consequently,

$$
\boxed{X=L\frac{s_x}{s_z},\qquad Y=L\frac{s_y}{s_z}.}
$$

Conversely, the direction to a point on the screen is

$$
\mathbf s=\frac{(X,Y,L)}{\sqrt{X^2+Y^2+L^2}}.
$$

Insert this into the axial conservation equation:

$$
\frac{X\cos\theta+L\sin\theta}{\sqrt{X^2+Y^2+L^2}}=\sin\theta.
$$

Squaring and simplifying gives the implicit conic:

$$
\boxed{\cos(2\theta)X^2+L\sin(2\theta)X-\sin^2\theta Y^2=0.}
$$

The original, unsquared equation must still hold; squaring can introduce a second branch that is not physically illuminated. The simulator evaluates the unsquared constraint directly, rather than painting both mathematical branches.

### 5. Why the cross turns into a ring

| Tilt magnitude | Curve on a screen normal to the laser |
|---|---|
| 0° | Straight vertical line from the rotating horizontal wire |
| 0° to 45° (exclusive) | Physical branch of a hyperbola |
| 45° | Parabola, $Y^2=2LX$ for positive tilt |
| 45° to 90° (exclusive) | Ellipse approaching a circle |
| 90° | Singular ideal limit; not simulated |

The vertical wire produces a horizontal scattering streak because its conserved axial component is $s_y=0$. At zero tilt the two streaks intersect at the direct beam and form a cross.

The classification changes because the plane z = L cuts the cone at different inclinations. The sign of $\cos(2\theta)$ changes at 45°. The geometry varies continuously even though the conic classification changes. At the transition a curve may extend beyond the finite screen, so apparent disappearance is not evidence of a discontinuity.

A circle is exactly obtained by a plane perpendicular to a nondegenerate cone's axis. A screen perpendicular to the *laser* generally gives an ellipse near grazing incidence, not a perfect circle. The original experiment's actual screen orientation is unknown.

### 6. Predict the ellipse size and position

For $45^\circ<|\theta|<90^\circ$, let $D=\cos(2\theta)<0$. Completing the square yields

$$
\frac{(X-X_c)^2}{a^2}+\frac{Y^2}{b^2}=1,
$$

where

$$
X_c=-\frac{L\sin(2\theta)}{2D},\qquad
a=L\left|\frac{\sin\theta\cos\theta}{D}\right|,\qquad
b=\frac{L|\cos\theta|}{\sqrt{-D}}.
$$

The direct beam at X = Y = 0 lies on the ellipse, since $|X_c|=a$. Reversing θ mirrors the ellipse across the y-axis without changing its size. All dimensions scale linearly with L. For L = 1 m:

| θ | Center X (m) | a (m) | b (m) |
|---:|---:|---:|---:|
| −75° | −0.289 | 0.289 | 0.278 |
| 50° | 2.836 | 2.836 | 1.542 |
| 60° | 0.866 | 0.866 | 0.707 |
| 75° | 0.289 | 0.289 | 0.278 |
| 85° | 0.088 | 0.088 | 0.088 |
| 89° | 0.0175 | 0.0175 | 0.0175 |

Near alignment, write $\epsilon=\pi/2-|\theta|$ in radians. For small positive ε, $a\approx b\approx L\epsilon$. The ring becomes circular in shape while shrinking to a point. This distinguishes the ideal projection from a claim that the ring has a constant radius.

### 7. Diffraction is a wave phenomenon

The geometrical locus tells us the allowed directions, not how the optical energy is distributed.

In scalar Fraunhofer diffraction, Babinet's principle relates the scattered field of a thin opaque strip to that of a complementary slit of equal width, away from the unscattered beam. For normal incidence and a slit of width d, integrating the field across its width gives

$$
A(\beta)\propto\int_{-d/2}^{d/2}
e^{-ikx\sin\beta}\,dx
=d\,\operatorname{sinc}\left(\frac{\pi d}{\lambda}\sin\beta\right),
$$

$$
I(\beta)\propto |A|^2\propto
\operatorname{sinc}^2\left(\frac{\pi d}{\lambda}\sin\beta\right),
\quad\operatorname{sinc}(q)=\frac{\sin q}{q}.
$$

The zeros occur at $d\sin\beta=m\lambda$ for nonzero integers m where the angle is physically accessible. In the small-angle, far-field limit, adjacent minima are separated by approximately

$$
\Delta X\approx\frac{\lambda L}{d}.
$$

For λ = 650 nm, d = 150 μm and L = 1 m, the predicted spacing is about 4.33 mm. Increasing λ spreads the fringes; increasing d compresses them. The far-field approximation requires sufficiently large propagation distance relative to the square of the relevant illuminated transverse dimension divided by λ (or an optical Fourier-plane setup).

Babinet's ideal scalar strip is not an exact model of a real conducting cylinder. Polarization, material and reflection matter; see references below.

### 8. Finite illumination and the implemented intensity approximation

A real beam illuminates only part of the cylinder. This relaxes exact axial wavevector conservation. The renderer uses a Gaussian tolerance around the ideal locus with mismatch

$$
\Delta=\mathbf s\cdot\mathbf u-\sin\theta.
$$

Ignoring pixel broadening, the implemented width is $\sigma_\Delta=|\cos\theta|/(kw)$. At finite canvas resolution the code adds a pixel-dependent tolerance in quadrature to keep the narrow curve visible. This is a modeling/display convention, not a fit to measured beam profiles.

On the ideal cone the magnitude of transverse momentum transfer is

$$
|\mathbf k_{s,\perp}-\mathbf k_{i,\perp}|
=2k|\cos\theta|\,|\sin(\phi/2)|.
$$

The renderer combines the following dimensionless illustrative contributions:

$$
I_\text{wire}\approx e^{-\Delta^2/(2\sigma_\Delta^2)}
\left[
\operatorname{sinc}^2\left(\frac{2\pi d}{\lambda}|\cos\theta|\,|\sin(\phi/2)|\right)
+0.32R|\sin(\phi/2)|
\right].
$$

Here R is the reflection slider (0 to 1). The sinc argument matches the transverse transfer magnitude multiplied by d/2; this is a heuristic extension of near-forward strip diffraction, not a rigorous oblique-cylinder solution. The second term is a phenomenological reflection contribution, not a measured reflectivity or Fresnel coefficient.

The two wire intensities are added incoherently in the visualization, with an optional Gaussian direct-beam spot. A logarithmic exposure mapping and approximate wavelength colors make the dynamic range visible. None of these display values are calibrated optical power.

A full coherent calculation would instead combine complex scattered fields, including polarization and phase, before taking squared magnitude. A rigorous cylindrical Maxwell solver or calibrated scattering data would be needed to predict actual brightness around the ring.

### 9. Experiments to try

| Experiment | Prediction |
|---|---|
| Rotate from 0° to 45° to 75° | Cross becomes an open arc, then a closed ellipse when it fits the viewport |
| Compare −75° and +75° | Identical size; mirrored center |
| Double L while keeping θ fixed | Ellipse dimensions and center displacement double |
| Set R = 0, turn off direct beam, zoom close to origin | Near-forward scalar fringe structure becomes easier to inspect |
| Double wire diameter at θ = 0° | Near-forward fringe spacing is approximately halved |
| Increase wavelength | Wider diffraction fringes, changed display color; ideal cone locus unchanged |
| Change exposure | Display brightness changes, not the calculated cone |
| Increase θ magnitude toward 89° | Ring shrinks and becomes more nearly circular |

For a quantitative laboratory comparison, record the actual tilt, wavelength, wire diameter, beam profile, screen position and camera calibration. Fit observed ring coordinates to the unsquared constraint and report residuals. Measure fringe minima separately; do not infer wire diameter from the broad ring radius.

**Laser safety:** The virtual lab requires no real laser. If reproducing the experiment in a supervised optics lab, use suitable low-power educational equipment, beam stops and an enclosed or controlled beam path. Never look into a laser or its specular reflections; metallic wires can scatter light in unexpected directions.

### 10. What this demonstrates — and what it does not

The ideal scattering cone follows from ordinary wave physics, symmetry and conservation laws. Its conic sections illustrate how continuously varying a rotational parameter can transform an observable projection. No new force, extra dimension, or change in the underlying laws is required.

The screenshots that motivated the project do not establish the real angle, cylinder diameter, laser wavelength, screen orientation, material or camera response. Default values are illustrative, not recovered measurements. The intensity approximation omits finite wire ends, electromagnetic boundary conditions, polarization, roughness, junction scattering, coherent interference, camera perspective and calibrated radiometry. Very near axial alignment and in the near field, its assumptions may break down.

## Implementation and verification

- Single static HTML file with Canvas 2D rendering, CSS and JavaScript; no third-party runtime dependencies.
- Geometry: ray(), shape(), and the axial mismatch evaluated at each screen pixel.
- The in-browser **Geometry checks** exercise 3,240 cone directions across nine angles, verify unit length, axial conservation, normalized conic residuals for forward rays, and test the four shape classifications.
- These checks establish mathematical consistency, not agreement with measurements. A separate repository check runs the embedded numerical tests with Node.js.
- Simulation data stays in the browser; external reference links are optional.

## Deploy on GitHub Pages

The site is a static page, so no custom build or external hosting is needed.

1. After merging the initial changes, open [Settings → Pages](https://github.com/Aggredicus/Conical-Diffraction-Laser-Demo/settings/pages).
2. Under **Build and deployment**, select **Deploy from a branch**.
3. Select **main** and **/(root)**, then **Save**.
4. Check the Pages deployment status and open the site link at the top of this README.

Future updates to main will publish through the configured branch source. The included .nojekyll file allows the static content to be served without a Jekyll build.

## References and further study

1. L. M. Sanchez-Brea and F. J. Salgado-Remacha, “Three-dimensional diffraction of a thin metallic cylinder illuminated in conical incidence: application to diameter estimation,” *Applied Optics* **47**, 4804–4810 (2008). [Optica](https://opg.optica.org/ao/abstract.cfm?uri=ao-47-26-4804) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/18784786/). Directly relevant treatment of oblique-incidence cylindrical diffraction.
2. “Diameter estimation of cylinders by the rigorous diffraction model,” *Journal of the Optical Society of America A* **22**, 1402 (2005). [Optica](https://opg.optica.org/josaa/abstract.cfm?uri=josaa-22-7-1402). Discusses limitations of approximate diameter estimates.
3. University of Colorado Boulder, Physics Undergraduate Labs, [Diffraction from a Wire](https://physicslabs.colorado.edu/demos/optics/diffraction/diffraction-around-objects/diffraction-from-a-wire/). Educational description of Babinet's principle and slit-equivalent fringes.
4. Simon Fraser University, [6C20.20 Thin Wire Diffraction](https://www.sfu.ca/physics/demos/demos-experiments/thin-wire-diffraction-burnaby.html). Classroom wire diffraction demonstration.
5. GitHub Docs, [Configuring a publishing source for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## License

The repository's existing GNU General Public License v3.0 is preserved. See [LICENSE](LICENSE). This educational simulation is supplied without warranty.

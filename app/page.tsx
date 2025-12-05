import GarmentExperience from "@/components/GarmentExperience";

export default function Page() {
  return (
    <main>
      <section className="hero">
        <div>
          <div className="badge">Field Parka Capsule</div>
          <h1>Immersive Runway for the Alpine Field Parka Ensemble</h1>
        </div>
        <p>
          Explore a high-poly digital recreation of our weather-forged parka and
          tactical pants set. Studio-calibrated lighting, cinematic staging, and
          fluid runway choreography reveal every seam, stitch, and material
          nuance across the full figure.
        </p>
      </section>
      <div className="canvas-wrapper">
        <GarmentExperience />
        <div className="canvas-overlay" />
      </div>
      <section className="caption">
        <p>
          The garment leverages a tri-layer membrane fabrication, matte tactical
          paneling, and luminescent seam piping to broadcast a premium alpine
          aesthetic. Dynamic camera sweeps and runway pacing are tuned to mirror
          fashion week choreography while preserving a clear view of the full
          look from hood to boot.
        </p>
        <div className="metrics">
          <article>
            <h3>High Poly</h3>
            <span>92k virtual facets</span>
          </article>
          <article>
            <h3>2K Surface</h3>
            <span>Procedural textile weave</span>
          </article>
          <article>
            <h3>Studio HDR</h3>
            <span>4-point runway stage</span>
          </article>
          <article>
            <h3>Full Body</h3>
            <span>Head-to-toe coverage</span>
          </article>
        </div>
      </section>
    </main>
  );
}

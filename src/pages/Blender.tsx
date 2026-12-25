import { Band, Out, useWatch } from '../parts'
import { Stage } from '../Stage'

export const Blender = () => (
  <>
    <Band title="Blender" colour="green">A short night scene, and models you can pick up and turn right here on the page.</Band>
    <div className="wrap">
      <section>
        <h2>Pick one and turn it</h2>
        <Stage />
      </section>
    </div>
  </>
)

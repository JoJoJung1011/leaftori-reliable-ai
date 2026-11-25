type Tensor = {dataType: string; shape: readonly number[]};
/** Refuse incompatible model assets instead of interpreting float/int8 output as uint8 scores. */
export function validateLocalModelTensors(model: {inputs: readonly Tensor[]; outputs: readonly Tensor[]}, labels: number) {
  const same = (shape: readonly number[], expected: number[]) => shape.length === expected.length && shape.every((value,index)=>value===expected[index]);
  if (model.inputs.length !== 1 || model.outputs.length !== 1 || model.inputs[0].dataType !== "uint8" || model.outputs[0].dataType !== "uint8" || !same(model.inputs[0].shape,[1,224,224,3]) || !same(model.outputs[0].shape,[1,labels])) throw new Error("The bundled plant classifier is incompatible with its image or label format.");
}

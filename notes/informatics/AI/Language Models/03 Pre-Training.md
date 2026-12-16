[^Date]: 2026.12.10
[^Title]: Pre-Training
[^Tag]: Informatics, Machine Learning, Language Models
[^Order]: 3
[^Visible]: 0

本文介绍基于transformer的语言模型的预训练。

## Cross Entropy Loss

如果选择使用交叉熵来计算next token prediction的loss，那么我们只需找到数据的分布和模型的分布，然后按照定义就可以得出交叉熵的表达式，再除以总token数就是平均到每个token上的next token的loss的表达式。对于训练集$D$，设总token数为$|T|$，每一串连续的token $x$用$|x|$表示其token数（“连续”也即相邻之间存在next token关系，没有被隔断）。那么，对于任意$i<|x|$，训练集上$x_1,\cdots,x_i$的next token是$x_{i+1}$，因此数据的分布是一个单元的分布$p_d(x_{i+1}\mid x_1,\cdots,x_i)=1$，对于其他任意token $t$满足$p_d(t\mid x_1,\cdots,x_i)=0$。而模型的输出层经过softmax以后会给出一个预测的分布$p_{\theta}(t\mid x_1,\cdots,x_i)$。我们希望模型的分布向数据的分布靠拢，因此计算交叉熵时数据的分布在前。根据交叉熵的定义，写出loss的表达式$-\dfrac{1}{|T|}\sum\limits_{x\in D}\sum\limits_{i=1}^{|x|-1}\sum\limits_{t}p_d(t\mid x_1,\cdots,x_i)\log p_{\theta}(t\mid x_1,\cdots,x_i)$。其中，$p_d(t\mid x_1,\cdots,x_i)$这一项只有在$t=x_{i+1}$时才不为0，因此可以化简得到$-\dfrac{1}{|T|}\sum\limits_{x\in D}\sum\limits_{i=1}^{|x|-1}p_d(x_{i+1}\mid x_1,\cdots,x_i)\log p_{\theta}(x_{i+1}\mid x_1,\cdots,x_i)$，也即：
$$
\ell(\theta;D)=-\dfrac{1}{|T|}\sum\limits_{x\in D}\sum\limits_{i=1}^{|x|-1}\log p_{\theta}(x_{i+1}\mid x_1,\cdots,x_i)
$$
这个平均到token的量取指数就是我们通常所说的perplexity(困惑度)，它用来衡量模型在选候选词时的“犹豫程度”。

## Optimizer

### Stochastic Gradient Descent

#### Algorithm

最简单的基于梯度下降的优化器就是[机器学习](/post/2tzrsc/#gradient-descent)里的随机梯度下降(Stochastic Gradient Descent, SGD)，它在每一步只用庞大数据集的一小部分来估计梯度下降的方向，然后把所有参数都往这个方向调。

对于一个随机的初始权重$\theta_0$，第$t$步从训练集$D$中随机选取一个子集$B_t$，称为一个batch(批)。确定学习率$\alpha$，用下面的迭代式做更新：
$$
\theta_{t+1}\leftarrow \theta_t-\alpha \nabla \ell(\theta_t;B_t)
$$
每一步使用的batch大小和学习率一样属于超参数。

#### Weight Decay

如果对损失函数做了L2正则化（超链接TODO），也即在loss上加一项参数的平方和$\ell_{\text{reg}} = \ell + \dfrac{\lambda}{2}\|\theta\|^2$来惩罚过大的参数，那么梯度就会多出一项$\lambda\theta$：$\nabla \ell_{\text{reg}} = \nabla \ell + \lambda\theta$。代入 SGD的迭代式，得到更新公式：

$$
\theta_t \leftarrow \theta_t - \alpha(\nabla\ell(\theta_t;B_t) + \lambda\theta_t)
$$

这等价于每一步迭代先把参数缩小一个固定的比例，然后再做原本的梯度下降：

$$
\theta_t \leftarrow \underbrace{(1 - \alpha_t\lambda)\theta_t}_{\text{weight decay}} - \alpha \nabla\ell(\theta_t;B_t)
$$

### Adaptive Moment Estimation

#### Adam

在SGD这样的优化器算法里，模型的所有参数共用同一个学习率。也即，所有参数都会按照自己所在方向上给定的梯度分量（一个标量）前进一个固定的步长（这个步长是由当前的学习率确定的）。然而，在transformer这样结构复杂的模型里，不同方向的梯度（陡峭程度）会差好几个数量级。一个好的优化器必须学会在陡峭的地方必须用小的步长，防止发散；而在平缓的地方使用足够长的步长，防止不收敛。共用学习率的更新方式无法满足这一要求。

为了解决这个问题，一个方案是给每个参数各自分配步长，让梯度大的参数步长小，梯度小的参数步长大。

设参数$\theta^{(i)}$方向上梯度的分量为$g$（一个标量）。最直接的想法是，独立考察每个参数，直接对步长做归一化：$\theta^{(i)} \leftarrow \theta^{(i)} - \alpha \cdot \dfrac{g}{|g|}$。然而对于SGD这样的随机方法而言，这样做很容易受到噪声的干扰：每一次更新时，梯度都是在某个随机的batch上算出来的，这样的更新方式产生的效果接近随机游走。

自适应矩估计(Adaptive Moment Estimation, Adam)算法把每一轮拿到的梯度看作一个随机变量，引入概率的工具来实现更好的估计。为了估计$g$的一阶矩$\mathbb{E}[g]$和二阶矩$\mathbb{E}[g^2]$，引入两个超参数$\beta_1,\beta_2$，根据每一轮给定的梯度分量$g_t$做以下迭代：
$$
\begin{aligned}
m &\leftarrow \beta_1 m + (1 - \beta_1) g_t\\
v &\leftarrow \beta_2 v + (1 - \beta_2) g_t^2
\end{aligned}
$$

这一迭代实现的是对所有历史梯度的一种加权平均。以$m$的估计为例，我们有$m_0=(1-\beta_1)g_0$，$m_1=(1-\beta_1)(\beta_1 g_0+g_1)$，$m_2=(1-\beta_1)(\beta_1^2g_0+\beta_1g_1+g_2)$，...，归纳可得
$$
m_t=(1-\beta_1)\sum\limits_{s=0}^{t}\beta_1^{t-s}g_s
$$
同理可得
$$
v_t=(1-\beta_2)\sum\limits_{s=0}^{t}\beta_2^{t-s}g_s^2
$$
通过给历史梯度做指数递减的加权，噪声得到抹平，这种加权平均称为“指数滑动平均(exponential moving average, EMA)”。

有了对$g$的一阶矩的估计$m_t$和二阶矩的估计$v_t$以后，Adam算法在学习率$\alpha$下走的步长是$\alpha\cdot \dfrac{m_t}{\sqrt{v_t}}$。把二阶矩用方差来表示会更容易理解这一表达式：根据方差的定义$\text{Var}(g)=\mathbb{E}[g^2]-\mathbb{E}[g]^2$，所以Adam算法的步长实际相当于$\alpha\cdot \dfrac{\mathbb{E}[g]}{\sqrt{\mathbb{E}[g]^2+\text{Var}(g)}}$。这保证了步长不会超过$\alpha$。$\text{Var}(g)$越大，步长越小。而方差相当于对梯度噪声的估计。Adam算法会在噪声越大时让步长越小，也即“走得越谨慎”。

实践中，为了防止分母下溢到$0$，还会加一个小常数$\varepsilon$。综上，Adam算法的迭代式为
$$
\theta^{(i)}\leftarrow \theta^{(i)}-\alpha\cdot\dfrac{m_t}{\sqrt{v_t}+\varepsilon}
$$
通常取$\beta_1=0.9$，$\beta_2=0.999$。训练大语言模型时，常用$\beta_2=0.95$。学习率$\alpha$在Adam算法里相当于步长的上界，训练大语言模型时一般取$10^{-3}$或$10^{-4}$量级。

实践中的另一个修正针对的是EMA在启动时对$m$和$v$的估计偏小的问题。以$m$为例：假设$g_i$是恒定的值$g_0$，那么根据等比数列求和$m_t=(1-\beta_1)\sum\limits_{s=0}^{t}\beta_1^{t-s}g_0=g_0(1-\beta_1^t)$。可见相比于真实的一阶矩，我们的估计会让它缩小一个$1-\beta_1^t$的因子，这个效应只有在$t\to +\infty$时才会彻底消除。为此我们始终把$\dfrac{1}{1-\beta_1^t}$这个因子乘在对$m_t$的估计上。$v$也是同理。因此实践中Adam算法的迭代如下
$$
\theta^{(i)}\leftarrow \theta^{(i)}-\alpha\cdot\dfrac{\sqrt{1-\beta_2^t}}{1-\beta_1^t}\cdot\dfrac{m_t}{\sqrt{v_t}+\varepsilon}
$$

#### AdamW

如果对损失函数做了L2正则化，在SGD里这对应梯度多出$\lambda\theta$这一项，结果是更新时权重会自动按比例衰减。而在Adam算法里，我们用一阶矩和二阶矩的估计代替了原本的梯度，它使得情况更复杂了一些：新的梯度$\tilde g_t = g_t + \lambda\theta^{(i)}_t$；对于$m$，指数滑动平均分解出两项$\tilde m_t = m_t + \lambda(1-\beta_1)\sum\limits_{s=0}^{t} \beta_1^{t-s}\theta^{(i)}_s$。等比数列求和近似为1，$\theta_s^{(i)}$可以认为近似恒定，那么$\tilde m_t\approx m_t+\lambda \theta^{(i)}_t$；同样可以分析$\tilde v_t$，因为二阶项的原因，结果是$\tilde v_t\approx v_t$。所以，如果原本的Adam算法的迭代式为$\theta^{(i)}\leftarrow \theta^{(i)}-\alpha\cdot\dfrac{m_t}{\sqrt{v_t}}$，新的梯度下迭代式就是$\theta^{(i)}\leftarrow \theta^{(i)}-\alpha\cdot\dfrac{m_t+\lambda \theta_t^{(i)}}{\sqrt{v_t}}$，增加的项是$\alpha\cdot \dfrac{\lambda \theta_t^{(i)}}{\sqrt{v_t}}$。

由此可见，权重衰减不再是一个固定的比例，而是和参数对应的梯度大小成反比。某个权重梯度越小，衰减得反而越快。这反而给训练带来了麻烦。

带有weight decay的Adam算法简称“AdamW”，它对这个问题的解决办法是：不把$\lambda\theta$加到梯度里，而是直接对权重做固定比例的衰减。这称为“decoupled weight decay”：
$$
\theta^{(i)}\leftarrow \theta^{(i)}-\alpha_t\lambda \theta^{(i)}-\alpha_t\cdot\dfrac{\sqrt{1-\beta_2^t}}{1-\beta_1^t}\cdot\dfrac{m_t}{\sqrt{v_t}+\varepsilon}
$$
实践中，一般取$\lambda=0.1$。

### Learning Rate Scheduling

一般而言，各种优化器里拿到的梯度都是有噪声的。此时，如果学习率是固定的，那么在我们快要到达最优解附近时就会被噪声推来推去，无法收敛。换言之，在训练后期，优化器拿到的真正的梯度信号很弱，噪声信号占主导。而训练前期，梯度信号占主导。我们希望看到的是，训练前期依靠准确的梯度信号大步前进，在即将收敛时减小步长准确收敛。

因此，实践中一般不会使用固定的学习率，而是会让学习率随着训练过程发生变化。这称为“学习率调度(learning rate scheduling)”。例如，最简单的调度方案是让学习率做随着步数的加深而做某种递减。比如$\theta_{t+1}\leftarrow \theta_t-\dfrac{\alpha_0}{\sqrt{t+1}} \nabla \ell(\theta_t;B_t)$。

下面介绍一种常用的调度方案。它分为三个阶段：

第一阶段称为“预热(warm-up)”。预热阶段，学习率从0开始线性增加到一个定值$\alpha_{\text{max}}$，也即$\alpha_t=\dfrac{t}{T_{w}}\alpha_{\max}$（$t<T_w$）。需要预热阶段是因为随机初始化参数的模型在刚开始时梯度很乱而且通常又很大，步长太大很容易刚开始就把模型推到一个很差的区域，运气不好甚至会直接发散。另一方面，如果使用Adam优化器，它对梯度的估计（尤其是二阶矩）刚开始也不准，因为样本太少，预热也可以降低风险。

第二阶段称为“余弦退火(cosine annealing)”。余弦退火阶段，学习率从$\alpha_{\max}$以三角函数曲线的方式平滑降到$\alpha_{\min}$。写成公式也就是$\alpha_t = \alpha_{\min} + \dfrac{1}{2}\left(1 + \cos\left(\dfrac{t-T_w}{T_c-T_w}\pi\right)\right)(\alpha_{\max} - \alpha_{\min})$（$T_w \le t \le T_c$）。“余弦”保证这一阶段开头和结尾的斜率都是0，让模型有时间在$\alpha_{\max}$和$\alpha_{\min}$都停留足够久，顺利完成过渡。

第三阶段学习率保持在$\alpha_{\min}$，$\alpha_t=\alpha_{\min}$（$t>T_c$）。

<img src="../../../image/image-20261206014017551.png" alt="image-20261206014017551" style="zoom:33%;" />

> 2023年Llama的训练就用了上面这个带有余弦退火的调度方案。当时$\alpha_{\min}$取$\dfrac{\alpha_{\max}}{10}$。

### Gradient Clipping

有的时候，我们会遇到梯度太大的情况。为了避免这种情况带来的不稳定性，我们通常会限制梯度的$\ell_2$-norm不超过一个固定的上界。这就是“梯度裁剪(gradient clipping)”。做法很简单：如果梯度$g$的$\ell_2$-norm没有超过$M$，什么都不做；如果超过了，令$g\leftarrow \dfrac{M}{\|g\|_2+\varepsilon}\cdot g$。这里的$\varepsilon$依然是工程上的处理，防止除以0。

## Reference

[1] Stanford CS336 Language Modeling from Scratch - *Assignment 1: Language Modeling & Transformer Implementation*



















